package handlers

import (
	"fmt"
	"net/http"
	"os"
	"path/filepath"
	"time"
	"io"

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

		file, header, err := c.Request.FormFile("file")
		if err != nil {
			c.JSON(http.StatusBadRequest, gin.H{"error": "file required"})
			return
		}
		defer file.Close()

		// temp save
		tmpPath := filepath.Join(os.TempDir(), fmt.Sprintf("upload-%d", time.Now().UnixNano()))
		out, _ := os.Create(tmpPath)
		defer out.Close()
		size, _ := io.Copy(out, file)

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
				MimeType:       header.Header.Get("Content-Type"),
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

		// increment download counter
		file.DownloadCount++
		db.Save(&file)

		c.FileAttachment(file.Content.FilePath, file.OriginalName)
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

