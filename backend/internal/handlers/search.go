package handlers

import (
	"net/http"

	"github.com/gin-gonic/gin"
	"github.com/google/uuid"
	"gorm.io/gorm"

	"github.com/Ndokania29/balkanId_FileHandle/backend/internal/models"
)

func SearchFilesHandler(db *gorm.DB) gin.HandlerFunc {
	return func(c *gin.Context) {
		var req models.FileSearchRequest
		if err := c.ShouldBindQuery(&req); err != nil {
			c.JSON(http.StatusBadRequest, gin.H{"error": "invalid search params"})
			return
		}

		// Pagination defaults
		if req.Page <= 0 {
			req.Page = 1
		}
		if req.Limit <= 0 {
			req.Limit = 20
		}
		offset := (req.Page - 1) * req.Limit

		// Get current user
		userIDStr, _ := c.Get("user_id")
		userID, _ := uuid.Parse(userIDStr.(string))

		// Build query
		query := db.Preload("Content").Model(&models.File{})

		// Ownership or public
		if req.IsPublic != nil && *req.IsPublic {
			query = query.Where("is_public = TRUE")
		} else {
			query = query.Where("user_id = ?", userID)
		}

		// Filters
		if req.Query != "" {
			query = query.Where("original_name ILIKE ? OR display_name ILIKE ?", "%"+req.Query+"%", "%"+req.Query+"%")
		}
		if req.MimeType != "" {
			query = query.Joins("JOIN file_contents ON files.content_id = file_contents.id").Where("file_contents.mime_type = ?", req.MimeType)
		}
		if req.MinSize != nil {
			query = query.Joins("JOIN file_contents ON files.content_id = file_contents.id").Where("file_contents.file_size >= ?", *req.MinSize)
		}
		if req.MaxSize != nil {
			query = query.Joins("JOIN file_contents ON files.content_id = file_contents.id").Where("file_contents.file_size <= ?", *req.MaxSize)
		}
		if req.StartDate != nil {
			query = query.Where("files.created_at >= ?", *req.StartDate)
		}
		if req.EndDate != nil {
			query = query.Where("files.created_at <= ?", *req.EndDate)
		}

		// Count total
		var total int64
		query.Count(&total)

		// Results
		var files []models.File
		query.Limit(req.Limit).Offset(offset).Find(&files)

		c.JSON(http.StatusOK, gin.H{
			"files":       files,
			"total":       total,
			"page":        req.Page,
			"limit":       req.Limit,
			"total_pages": (total + int64(req.Limit) - 1) / int64(req.Limit),
		})
	}
}
