package config

import (
	"log"
	"os"
)

type Config struct {
	Port             string
	DatabaseURL      string
	JWTSecret        string
	StoragePath      string
	MaxUploadSize    int64
	RateLimitRPS     int
	UserStorageQuota int64
}

func LoadConfig() *Config {
	cfg := &Config{
		Port:             getEnv("PORT", "8080"),
		DatabaseURL:      getEnv("DATABASE_URL", "postgres://postgres:postgres@localhost:5432/balkanid_git?sslmode=disable"),
		JWTSecret:        getEnv("JWT_SECRET", "supersecret"),
		StoragePath:      getEnv("STORAGE_PATH", "./data/files"),
		MaxUploadSize:    50 << 20, // 50 MB
		RateLimitRPS:     2,
		UserStorageQuota: 10 << 20, // 10 MB
	}
	log.Printf("Config loaded. Port=%s, DB=%s", cfg.Port, cfg.DatabaseURL)
	return cfg
}

func getEnv(key, def string) string {
	val := os.Getenv(key)
	if val == "" {
		return def
	}
	return val
}
