package main

import (
	"log"

	"github.com/gin-gonic/gin"
	"github.com/Ndokania29/balkanId_FileHandle/backend/internal/config"
	"github.com/Ndokania29/balkanId_FileHandle/backend/internal/db"
	"github.com/Ndokania29/balkanId_FileHandle/backend/internal/handlers"
	"github.com/Ndokania29/balkanId_FileHandle/backend/internal/models"
	"github.com/Ndokania29/balkanId_FileHandle/backend/internal/middleware"
)

func main() {
	cfg := config.LoadConfig()
	database := db.Connect(cfg.DatabaseURL)

	// migrate models
	if err := database.AutoMigrate(&models.User{}, &models.FileContent{}, &models.File{}); err != nil {
		log.Fatalf("migration failed: %v", err)
	}

	r := gin.Default()
	r.Use(middleware.CORSMiddleware())
	r.RedirectTrailingSlash = false
	r.RedirectFixedPath = false

	// health check
	r.GET("/health", func(c *gin.Context) {
		c.JSON(200, gin.H{"status": "ok"})
	})

	// auth routes
	r.POST("/register", handlers.RegisterHandler(database))
	r.POST("/login", handlers.LoginHandler(database))
	auth := r.Group("/")
    auth.Use(middleware.AuthRequired(),middleware.RateLimit(cfg.RateLimitRPS))
    {
        auth.POST("/upload", handlers.UploadHandler(database, cfg))
        auth.GET("/files", handlers.ListFilesHandler(database))
        auth.GET("/search", handlers.SearchFilesHandler(database))
        auth.DELETE("/files/:id", handlers.DeleteFileHandler(database, cfg))
        auth.PUT("/files/:id/share", handlers.ShareFileHandler(database))
        auth.GET("/stats", handlers.StorageStatsHandler(database))
        auth.POST("/folders", handlers.CreateFolderHandler(database))
        auth.GET("/folders", handlers.ListFoldersHandler(database))
        auth.PUT("/files/:id/share-user", handlers.ShareWithUserHandler(database))
        auth.GET("/shared-with-me", handlers.FilesSharedWithMeHandler(database))
    
    }

    r.GET("/files/:id/download", handlers.DownloadFileHandler(database))
    r.GET("/files/:id/download/", handlers.DownloadFileHandler(database))

	log.Printf("Server running on :%s", cfg.Port)
	if err := r.Run(":" + cfg.Port); err != nil {
		log.Fatalf("server error: %v", err)
	}
}
