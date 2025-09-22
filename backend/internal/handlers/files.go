package handlers

import (
    "fmt"
    "net/http"
    "os"
    "path/filepath"
    "time"
    "io"
    "net/url"

    "github.com/gin-gonic/gin"
    "github.com/google/uuid"
    "gorm.io/gorm"

    "github.com/Ndokania29/balkanId_FileHandle/backend/internal/config"
    "github.com/Ndokania29/balkanId_FileHandle/backend/internal/models"
    "github.com/Ndokania29/balkanId_FileHandle/backend/internal/storage"
    "github.com/Ndokania29/balkanId_FileHandle/backend/internal/utils"
)

// Upload file (JWT protected)
func UploadHandler(db *gorm.DB, cfg *config.Config) gin.HandlerFunc {
	return func(c *gin.Context) {
		userIDStr, _ := c.Get("user_id")
		userID, _ := uuid.Parse(userIDStr.(string))

        c.Request.Body = http.MaxBytesReader(c.Writer, c.Request.Body, cfg.MaxUploadSize)
        file, header, err := c.Request.FormFile("file")
		if err != nil {
			c.JSON(http.StatusBadRequest, gin.H{"error": "file required"})
			return
		}
		defer file.Close()

        head := make([]byte, 512)
        n, _ := file.Read(head)
        detected := http.DetectContentType(head[:n])
        _, _ = file.Seek(0, 0)

		// temp save
		tmpPath := filepath.Join(os.TempDir(), fmt.Sprintf("upload-%d", time.Now().UnixNano()))
        out, _ := os.Create(tmpPath)
		defer out.Close()
        var written int64
        buf := make([]byte, 32*1024)
        for {
            nr, er := file.Read(buf)
            if nr > 0 {
                if written+int64(nr) > cfg.MaxUploadSize {
                    c.JSON(http.StatusRequestEntityTooLarge, gin.H{"error": "file too large"})
                    _ = out.Close()
                    _ = os.Remove(tmpPath)
                    return
                }
                nw, _ := out.Write(buf[0:nr])
                written += int64(nw)
            }
            if er == io.EOF {
                break
            }
            if er != nil {
                c.JSON(http.StatusInternalServerError, gin.H{"error": "upload failed"})
                _ = out.Close()
                _ = os.Remove(tmpPath)
                return
            }
        }
        size := written

        declared := header.Header.Get("Content-Type")
        if declared != "" && detected != "" && detected != declared {
            _ = os.Remove(tmpPath)
            c.JSON(http.StatusBadRequest, gin.H{"error": "mime type mismatch"})
            return
        }

        // hash
		hash, _, _ := utils.SHA256File(tmpPath)

		// check dedup
		var content models.FileContent
		if err := db.First(&content, "content_hash = ?", hash).Error; err == gorm.ErrRecordNotFound {
			// new content
			content = models.FileContent{
				ID:             uuid.New(),
				ContentHash:    hash,
				FilePath:       "",
				FileSize:       size,
                MimeType:       detected,
				ReferenceCount: 1,
				CreatedAt:      time.Now(),
				
			}

            st := storage.NewFileStorage(cfg.StoragePath)
			finalPath, _ := st.SaveFile(tmpPath, hash)
			content.FilePath = finalPath
			db.Create(&content)
		} else {
			// already exists
			content.ReferenceCount++
			db.Save(&content)
			_ = os.Remove(tmpPath)
		}

        var totalUsed int64
        {
            var userFiles []models.File
            db.Preload("Content").Where("user_id = ?", userID).Find(&userFiles)
            seen := map[string]bool{}
            for _, f := range userFiles {
                if !seen[f.Content.ContentHash] {
                    totalUsed += f.Content.FileSize
                    seen[f.Content.ContentHash] = true
                }
            }
            if !seen[hash] {
                if totalUsed+size > cfg.UserStorageQuota {
                    if content.ReferenceCount > 1 {
                        content.ReferenceCount--
                        db.Save(&content)
                    } else if content.FilePath != "" {
                        _ = os.Remove(content.FilePath)
                        db.Delete(&content)
                    }
                    c.JSON(http.StatusForbidden, gin.H{"error": "storage quota exceeded"})
                    return
                }
            }
        }

		// insert file metadata
		fileMeta := models.File{
			ID:           uuid.New(),
			UserID:       userID,
			ContentID:    content.ID,
			OriginalName: header.Filename,
			DisplayName:  header.Filename,
			IsPublic:     false,
			CreatedAt:    time.Now(),
			UpdatedAt:    time.Now(),
		}
		db.Create(&fileMeta)

		c.JSON(http.StatusOK, gin.H{
			"message":  "uploaded",
			"filename": header.Filename,
			"hash":     hash,
		})
	}
}

// List files of current user
func ListFilesHandler(db *gorm.DB) gin.HandlerFunc {
	return func(c *gin.Context) {
		userIDStr, _ := c.Get("user_id")
		userID, _ := uuid.Parse(userIDStr.(string))

		var files []models.File
		db.Preload("Content").Where("user_id = ?", userID).Find(&files)

		c.JSON(http.StatusOK, gin.H{"files": files})
	}
}
// Delete file (only owner can delete)
func DeleteFileHandler(db *gorm.DB, cfg *config.Config) gin.HandlerFunc {
	return func(c *gin.Context) {
		userIDStr, _ := c.Get("user_id")
		userID, _ := uuid.Parse(userIDStr.(string))
		fileID := c.Param("id")

		var file models.File
		if err := db.First(&file, "id = ? AND user_id = ?", fileID, userID).Error; err != nil {
			c.JSON(http.StatusForbidden, gin.H{"error": "not allowed"})
			return
		}

		// reduce reference count
		var content models.FileContent
		db.First(&content, "id = ?", file.ContentID)
		if content.ReferenceCount > 1 {
			content.ReferenceCount--
			db.Save(&content)
		} else {
			// delete physical file
			_ = os.Remove(content.FilePath)
			db.Delete(&content)
		}

		// delete metadata
		db.Delete(&file)

		c.JSON(http.StatusOK, gin.H{"message": "file deleted"})
	}
}
// Download file (public/private check)
func DownloadFileHandler(db *gorm.DB) gin.HandlerFunc {
	return func(c *gin.Context) {
		fileID := c.Param("id")

		var file models.File
		if err := db.Preload("Content").First(&file, "id = ?", fileID).Error; err != nil {
			c.JSON(http.StatusNotFound, gin.H{"error": "file not found"})
			return
		}

		// If not public, require JWT
		if !file.IsPublic {
			_, exists := c.Get("user_id")
			if !exists {
				c.JSON(http.StatusForbidden, gin.H{"error": "not allowed"})
				return
			}
		}

        file.DownloadCount++
        db.Save(&file)

        c.Header("Content-Type", file.Content.MimeType)
        c.Header("Content-Disposition", fmt.Sprintf("attachment; filename=\"%s\"", url.QueryEscape(file.OriginalName)))
        c.File(file.Content.FilePath)
	}
}

// Toggle sharing
func ShareFileHandler(db *gorm.DB) gin.HandlerFunc {
	return func(c *gin.Context) {
		userIDStr, _ := c.Get("user_id")
		userID, _ := uuid.Parse(userIDStr.(string))
		fileID := c.Param("id")

		var body struct {
			IsPublic bool `json:"is_public"`
		}
		if err := c.ShouldBindJSON(&body); err != nil {
			c.JSON(http.StatusBadRequest, gin.H{"error": "invalid input"})
			return
		}

		var file models.File
		if err := db.First(&file, "id = ? AND user_id = ?", fileID, userID).Error; err != nil {
			c.JSON(http.StatusForbidden, gin.H{"error": "not allowed"})
			return
		}

		file.IsPublic = body.IsPublic
		db.Save(&file)

		c.JSON(http.StatusOK, gin.H{"message": "sharing updated", "is_public": file.IsPublic})
	}
}

