package models

import (
	"time"

	"github.com/google/uuid"
)

// Deduplicated content (
type FileContent struct {
	ID             uuid.UUID `json:"id" gorm:"type:uuid;primaryKey"`
	ContentHash    string    `json:"content_hash" gorm:"uniqueIndex;not null"`
	FilePath       string    `json:"file_path"`
	FileSize       int64     `json:"file_size"`
	MimeType       string    `json:"mime_type"`
	ReferenceCount int       `json:"reference_count"`
	CreatedAt      time.Time
}

// Metadata about a file owned by a user
type File struct {
	ID            uuid.UUID   `json:"id" gorm:"type:uuid;primaryKey"`
	UserID        uuid.UUID   `json:"user_id"`
	ContentID     uuid.UUID   `json:"content_id"`
	FolderID     *uuid.UUID `json:"folder_id"`
	OriginalName  string   `json:"original_name"`
	DisplayName   string    `json:"display_name"`
	Description   string `json:"description"`
	IsPublic      bool        `json:"is_public" gorm:"default:false"`
	DownloadCount int         `json:"download_count"`
	CreatedAt     time.Time
	UpdatedAt     time.Time
	Content       *FileContent `json:"content,omitempty" gorm:"foreignKey:ContentID"`
	User          *User        `json:"user,omitempty" gorm:"foreignKey:UserID"`
}

// FileSearchRequest - used for filtering in API
type FileSearchRequest struct {
	Query     string     `form:"query"`
	MimeType  string     `form:"mime_type"`
	MinSize   *int64     `form:"min_size"`
	MaxSize   *int64     `form:"max_size"`
	StartDate *time.Time `form:"start_date"`
	EndDate   *time.Time `form:"end_date"`
	IsPublic  *bool      `form:"is_public"`
	Page      int        `form:"page,default=1"`
	Limit     int        `form:"limit,default=20"`
}
type Folder struct {
	ID        uuid.UUID `json:"id" gorm:"type:uuid;primaryKey"`
	UserID    uuid.UUID `json:"user_id"`
	Name      string    `json:"name"`
	CreatedAt time.Time
	UpdatedAt time.Time
	Files     []File `json:"files" gorm:"foreignKey:FolderID"`
}
