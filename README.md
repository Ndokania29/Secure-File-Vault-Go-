## BalkanID File Vault – Full Stack (Go + React)

A production‑ready file vault with content deduplication, advanced search, secure sharing, per‑user quotas/rate‑limits, analytics, and a modern animated frontend (React + Tailwind + shadcn + Framer Motion).

### Tech Stack
- Backend: Go (Gin, Gorm, PostgreSQL)
- API: REST (JWT auth)
- DB: PostgreSQL
- Frontend: React + TypeScript + Vite + Tailwind + shadcn/ui + Framer Motion
- Containerization: Docker Compose

---

## 1) Architecture Overview

- Storage layer deduplicates by SHA‑256 content hash (one blob per hash, many file metadata rows can reference it).
- Metadata tables: `users`, `file_contents` (dedup layer), `files` (per‑user metadata), `file_shares` (user → user sharing).
- Rate limiting: per‑user RPS (default 2 rps) via middleware.
- Quotas: per‑user 10 MB default; enforced on upload (dedup‑aware).
- Public sharing: toggle per file; public link works without auth; download counts tracked.

---

## 2) Quick Start

### Using Docker
```bash
docker-compose up --build
# Backend → http://localhost:8080
# Frontend → http://localhost:5173
```

What compose runs
- Postgres 16 with persisted volume `dbdata`
- Backend built from `backend/Dockerfile`, exposed on 8080, files persisted in `filesdata`
- Frontend built from `frontend/Dockerfile`, served on 5173

Environment for Docker
- Edit `docker-compose.yml` if you need to change `VITE_API_URL`, `JWT_SECRET`, or DB creds
- For production behind a reverse proxy with TLS, set `VITE_API_URL=https://your-domain` and proxy both frontend and backend

### Local (dev)
Backend
```bash
cd backend
go run ./cmd/server
# http://localhost:8080/health → {"status":"ok"}
```

Frontend
```bash
cd frontend
npm install
echo "VITE_API_URL=http://localhost:8080" > .env.local
npm run dev
# http://localhost:5173
```

---

## 2.1) Production with Docker (recommended)

1) Create env files
- `backend/.env`:
```
PORT=8080
DATABASE_URL=postgres://postgres:postgres@db:5432/balkanid_git?sslmode=disable
JWT_SECRET=<strong-secret>
STORAGE_PATH=/data/files
```
- `frontend/.env` (or pass at build):
```
VITE_API_URL=https://your-domain
```

2) Build & run
```bash
docker compose build
docker compose up -d
```

3) Verify
- Frontend: http://localhost:5173
- Backend health: http://localhost:8080/health

4) Attach TLS (example)
- Place a reverse proxy like Caddy/Traefik/Nginx in front; proxy `/` to frontend 5173 and API paths to backend 8080, enable HTTPS.

5) Persistent data
- Postgres persists to `dbdata`
- Uploaded files (dedup content) to `filesdata`

6) Common Docker issues
- If Go module download fails during backend build, ensure outbound HTTPS works; we set `GOPROXY` to stabilize builds
- If frontend doesn’t call API correctly, confirm `VITE_API_URL` points to the public backend URL

## 3) Configuration

Backend env (defaults shown):
- `PORT=8080`
- `DATABASE_URL=postgres://postgres:postgres@localhost:5432/balkanid_git?sslmode=disable`
- `JWT_SECRET=supersecret`
- `STORAGE_PATH=./data/files`
- `MaxUploadSize=50MB` (in code)
- `RateLimitRPS=2` (raise to 5 in dev to avoid 429 during heavy reloads)
- `UserStorageQuota=10MB`

Frontend env:
- `VITE_API_URL=http://localhost:8080`

---

## 4) REST API Reference (Backend)

Auth
- POST `/register` { email, password } → 200 { message }
- POST `/login` { email, password } → 200 { token }

Files
- POST `/upload` (Bearer) multipart form field `file` → 200 { message, filename, hash }
- GET  `/files` (Bearer) → 200 { files: File[] }
- GET  `/search` (Bearer, query params: `query`, `mime_type`, `min_size`, `max_size`, `start_date`, `end_date`, `is_public`, `page`, `limit`) → 200 { files, total, page, limit, total_pages }
- PUT  `/files/:id/share` (Bearer) { is_public: boolean } → 200 { message, is_public }
- GET  `/files/:id/download` (Public if shared; otherwise Bearer) → 200 file stream (increments `download_count`)
- DELETE `/files/:id` (Bearer, owner only, respects dedup reference counts) → 200 { message }

Folders & Sharing
- POST `/folders` (Bearer) { name, parent_id? } → 200 Folder
- GET  `/folders` (Bearer) → 200 Folder[]
- PUT  `/files/:id/share-user` (Bearer owner) { shared_with, expires_at? } → 200 { message, share_id }
- GET  `/shared-with-me` (Bearer) → 200 FileShare[]

Stats
- GET `/stats` (Bearer) → 200 { total_used, original_used, storage_savings, savings_percentage }

Health
- GET `/health` → 200 { status: "ok" }

File model (selected fields):
```json
{
  "id": "uuid",
  "original_name": "string",
  "display_name": "string",
  "is_public": false,
  "download_count": 0,
  "CreatedAt": "timestamp",
  "content": {
    "content_hash": "sha256",
    "file_size": 123456,
    "mime_type": "image/png",
    "reference_count": 2
  }
}
```

---

## 5) Frontend Overview (React + shadcn/ui)

- Pages: Landing, Auth (Login/Register), Files, Shared with Me, Stats.
- Features:
  - Upload modal: drag‑and‑drop + Browse button (multi‑file, progress bars)
  - Files table: search + filters, download, toggle share, copy public link
  - Insights on Files: total items, unique files (by hash), total size, savings %
  - Stats dashboard: total/original/savings/quota progress
  - Dark/light theme toggle with persistence
  - Protected routes using JWT; token persisted in localStorage

---

## 6) How to Test (Postman/UAT)

Set `baseUrl = http://localhost:8080` and environment variable `token`.

Sequence
1) Register
  - POST {{baseUrl}}/register
  - Body: { "email": "a@a.com", "password": "Secret123" }
  - Expect 200
2) Login
  - POST {{baseUrl}}/login
  - Save `token` from response: pm.environment.set('token', json.token)
3) Upload
  - POST {{baseUrl}}/upload
  - Headers: Authorization: Bearer {{token}}
  - Body: form‑data → file: <pick small file>
  - Expect 200 { message, filename, hash }
4) List Files
  - GET {{baseUrl}}/files with Authorization
  - Expect an array with content metadata
  - Save first id: pm.environment.set('fileId', json.files[0].id)
5) Share Public
  - PUT {{baseUrl}}/files/{{fileId}}/share with Authorization
  - Body: { "is_public": true }
  - Expect 200 and is_public: true
6) Public Download (no auth)
  - GET {{baseUrl}}/files/{{fileId}}/download
  - Expect 200 with attachment
7) Stats
  - GET {{baseUrl}}/stats with Authorization
  - Expect totals and savings
8) Search
  - GET {{baseUrl}}/search?query=readme with Authorization
  - Expect pagination + files[]
9) Delete
  - DELETE {{baseUrl}}/files/{{fileId}} with Authorization
  - Expect 200 { message }

Negative tests
- Upload > 50MB → 413/400
- MIME mismatch (rename .png → .txt) → 400
- Exceed rate‑limit → 429
- Delete non‑owner’s file → 403

---

## 7) UAT Checklist

- Auth
  - Can register and login with valid credentials
  - Invalid email/password blocked with clear messages
- Upload
  - Single and multi‑file uploads work; progress shows; oversize blocked
  - Duplicate content increments reference_count; dedup saves space
- Files Table
  - Search & filters work (name, mime, size, dates)
  - Public toggle works; copying link downloads without auth
  - Delete removes only owner’s file; respects dedup refcounts
- Shared with Me
  - Shared items appear; expired shares don’t
- Stats
  - Total/original/savings reflect uploads
- Theme
  - Dark/light toggle persists across reloads
- Rate limiting
  - Bursts return 429; normal usage OK

---

## 8) CI / Automation (suggested setup)

Option A: Postman + Newman (API regression)
- Add a Postman collection with the sequence above
- GitHub Actions workflow runs `newman run collection.json --env-var baseUrl=$BASE_URL`

Option B: Playwright (UI smoke)
- Launch frontend, script: login → upload → toggle public → copy link → download → delete

Option C: Go tests (backend)
- Table tests for handlers: upload/list/search/share/delete/stats

---

## 9) Known Trade‑offs & Next Steps

- Public downloads currently served from the app server; consider object storage + presigned URLs for large files.
- MIME sniffing uses `http.DetectContentType`; consider magic‑number libraries for more accuracy.
- Add audit logs (upload/download/delete/share) table + admin view.
- Real‑time updates (SSE/WebSocket) for live download counts.
- Optional: collapse duplicates by content hash in Files view by default.

---

## 10) Screens (key flows)
- Landing → Login/Register → Files → Share → Public download → Stats

---

## 11) Troubleshooting

- 429 Too Many Requests in dev: React StrictMode may double‑invoke effects.
  - Workaround: raise `RateLimitRPS` to 5 in dev or temporarily disable StrictMode.
- Network error on /register: backend not running or VITE_API_URL mismatch. Ensure backend on :8080 and `.env.local` has VITE_API_URL.

---

## License
MIT (for the sample code in this repository)

