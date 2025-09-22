package handlers

import (
	"net/http"

	"github.com/gin-gonic/gin"
	"github.com/google/uuid"
	"gorm.io/gorm"
	"github.com/Ndokania29/balkanId_FileHandle/backend/internal/models"
)

func StorageStatsHandler(db *gorm.DB) gin.HandlerFunc {
	return func(c *gin.Context) {
		userIDStr, _ := c.Get("user_id")
		userID, _ := uuid.Parse(userIDStr.(string))

		var files []models.File
		db.Preload("Content").Where("user_id = ?", userID).Find(&files)

		var totalUsed int64
		var originalUsed int64
		seen := map[string]bool{}

		for _, f := range files {
			originalUsed += f.Content.FileSize
			if !seen[f.Content.ContentHash] {
				totalUsed += f.Content.FileSize
				seen[f.Content.ContentHash] = true
			}
		}

		savings := originalUsed - totalUsed
		percentage := 0.0
		if originalUsed > 0 {
			percentage = float64(savings) / float64(originalUsed) * 100
		}

		c.JSON(http.StatusOK, gin.H{
			"total_used": totalUsed,
			"original_used": originalUsed,
			"storage_savings": savings,
			"savings_percentage": percentage,
		})
	}
}
