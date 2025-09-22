package handlers

import (
	"net/http"
	"time"

	"github.com/gin-gonic/gin"
	"github.com/google/uuid"
	"gorm.io/gorm"
	"github.com/Ndokania29/balkanId_FileHandle/backend/internal/models"
)

// Share file with a specific user
func ShareWithUserHandler(db *gorm.DB) gin.HandlerFunc {
	return func(c *gin.Context) {
		ownerIDStr, _ := c.Get("user_id")
		ownerID, _ := uuid.Parse(ownerIDStr.(string))
		fileID := c.Param("id")

		var body struct {
			SharedWith string     `json:"shared_with"`
			ExpiresAt  *time.Time `json:"expires_at"`
		}
		if err := c.ShouldBindJSON(&body); err != nil {
			c.JSON(http.StatusBadRequest, gin.H{"error": "invalid input"})
			return
		}

		sharedWith, _ := uuid.Parse(body.SharedWith)

		share := models.FileShare{
			ID:        uuid.New(),
			FileID:    uuid.MustParse(fileID),
			OwnerID:   ownerID,
			SharedWith: sharedWith,
			ExpiresAt: body.ExpiresAt,
			CreatedAt: time.Now(),
		}
		db.Create(&share)

		c.JSON(http.StatusOK, gin.H{"message": "file shared", "share_id": share.ID})
	}
}

// List files shared with current user
func FilesSharedWithMeHandler(db *gorm.DB) gin.HandlerFunc {
	return func(c *gin.Context) {
		userIDStr, _ := c.Get("user_id")
		userID, _ := uuid.Parse(userIDStr.(string))

		var shares []models.FileShare
		db.Where("shared_with = ?", userID).Find(&shares)

		c.JSON(http.StatusOK, shares)
	}
}
