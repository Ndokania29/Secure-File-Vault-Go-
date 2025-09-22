package storage

import (
	
	"os"
	"path/filepath"
)

type FileStorage struct {
	BasePath string
}

func NewFileStorage(basePath string) *FileStorage {
	_ = os.MkdirAll(basePath, 0755)
	return &FileStorage{BasePath: basePath}
}

func (s *FileStorage) PathForContent(hash string) string {
	return filepath.Join(s.BasePath, hash)
}

// Save temporary file into permanent storage
func (s *FileStorage) SaveFile(tmpPath, hash string) (string, error) {
	target := s.PathForContent(hash)
	if _, err := os.Stat(target); err == nil {
		// already exists, delete tmp
		_ = os.Remove(tmpPath)
		return target, nil
	}
	if err := os.Rename(tmpPath, target); err != nil {
		return "", err
	}
	return target, nil
}
