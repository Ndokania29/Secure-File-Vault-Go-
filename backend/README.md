Backend Service

Prerequisites
- Go 1.21+
- Docker + Docker Compose
- PostgreSQL (or use docker-compose)

Environment
- PORT: default 8080
- DATABASE_URL: postgres://postgres:postgres@localhost:5432/balkanid_git?sslmode=disable
- JWT_SECRET: set a strong secret
- STORAGE_PATH: ./data/files
- MAX_UPLOAD_SIZE: configured in code via config (50MB default)
- RATE_LIMIT_RPS: default 2
- USER_STORAGE_QUOTA: default 10MB

Run (Docker Compose)
1. docker-compose up --build
2. API on http://localhost:8080

Run (Local)
1. Start Postgres and create DB
2. export JWT_SECRET=your_secret
3. go run ./cmd/server

Key Endpoints
- POST /register {email,password}
- POST /login -> {token}
- POST /upload (auth) multipart field: file
- GET /files (auth)
- GET /search (auth) query: query,mime_type,min_size,max_size,start_date,end_date,is_public
- PUT /files/:id/share (auth) {is_public}
- GET /files/:id/download (public if shared; auth otherwise)
- DELETE /files/:id (auth)
- GET /stats (auth)

Notes
- Deduplication via SHA-256 content hash
- MIME sniffing enforced; size limited; per-user storage quota enforced

