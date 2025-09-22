package handlers

import (
	"net/http"
	"time"

	"github.com/gin-gonic/gin"
	"github.com/google/uuid"
	"gorm.io/gorm"
	"github.com/Ndokania29/balkanId_FileHandle/backend/internal/models"
)

func CreateFolderHandler(db *gorm.DB) gin.HandlerFunc {
	return func(c *gin.Context) {
		userIDStr, _ := c.Get("user_id")
		userID, _ := uuid.Parse(userIDStr.(string))

		var body struct {
			Name string `json:"name" binding:"required"`
		}
		if err := c.ShouldBindJSON(&body); err != nil {
			c.JSON(http.StatusBadRequest, gin.H{"error": "invalid input"})
			return
		}

		folder := models.Folder{
			ID:        uuid.New(),
			UserID:    userID,
			Name:      body.Name,
			CreatedAt: time.Now(),
			UpdatedAt: time.Now(),
		}
		db.Create(&folder)

		c.JSON(http.StatusOK, folder)
	}
}

func ListFoldersHandler(db *gorm.DB) gin.HandlerFunc {
	return func(c *gin.Context) {
		userIDStr, _ := c.Get("user_id")
		userID, _ := uuid.Parse(userIDStr.(string))

		var folders []models.Folder
		db.Preload("Files").Where("user_id = ?", userID).Find(&folders)

		c.JSON(http.StatusOK, folders)
	}
}
