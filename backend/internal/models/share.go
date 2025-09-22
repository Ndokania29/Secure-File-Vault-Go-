package models

import (
	"time"

	"github.com/google/uuid"
)

type FileShare struct {
	ID        uuid.UUID `json:"id" gorm:"type:uuid;primaryKey"`
	FileID    uuid.UUID `json:"file_id"`
	OwnerID   uuid.UUID `json:"owner_id"`
	SharedWith uuid.UUID `json:"shared_with"`
	ExpiresAt *time.Time `json:"expires_at"`
	CreatedAt time.Time
}
