# BalkanID File Vault - Frontend

A modern, secure file vault frontend built with React, TypeScript, and Framer Motion.

## Features

- 🔐 **Secure Authentication** - JWT-based auth with form validation
- 📁 **File Management** - Upload, download, share, delete files
- 🔍 **Advanced Search** - Filter by name, MIME type, size, dates
- 📊 **Storage Statistics** - Real-time usage and deduplication stats
- 🎨 **Modern UI** - Animated components with professional design
- 📱 **Responsive** - Works on desktop and mobile

## Tech Stack

- React 18 + TypeScript
- Vite (build tool)
- Tailwind CSS (styling)
- Framer Motion (animations)
- Axios (API client)
- Lucide React (icons)

## Quick Start

1. **Install dependencies**
   ```bash
   npm install
   ```

2. **Set environment variables**
   Create `.env.local`:
   ```
   VITE_API_URL=http://localhost:8080
   ```

3. **Start development server**
   ```bash
   npm run dev
   ```

4. **Build for production**
   ```bash
   npm run build
   ```

## API Integration

The frontend connects to the Go backend API with the following endpoints:

- `POST /register` - User registration
- `POST /login` - User authentication
- `GET /files` - List user files
- `POST /upload` - Upload files
- `GET /search` - Search files with filters
- `PUT /files/:id/share` - Toggle public sharing
- `GET /files/:id/download` - Download files
- `DELETE /files/:id` - Delete files
- `GET /stats` - Storage statistics
- `GET /shared-with-me` - Files shared with user

## Project Structure

```
src/
├── components/
│   ├── ui/           # Reusable UI components
│   ├── Layout.tsx    # Main app layout
│   └── UploadModal.tsx
├── pages/
│   ├── Landing.tsx   # Landing page
│   ├── Auth.tsx      # Login/Register
│   ├── Files.tsx     # File management
│   ├── Stats.tsx     # Storage statistics
│   └── Shared.tsx    # Shared files
├── api/
│   ├── client.ts     # Axios configuration
│   └── endpoints.ts  # API functions
└── App.tsx           # Main app component
```

## Key Features

### Authentication
- Professional login/register forms
- Real-time validation
- JWT token management
- Protected routes

### File Management
- Drag-and-drop uploads
- Multi-file support
- Progress tracking
- File actions (download, share, delete)

### Search & Filtering
- Text search by filename
- MIME type filtering
- Size range filtering
- Date range filtering
- Combined filters

### Statistics Dashboard
- Storage usage charts
- Deduplication metrics
- Quota visualization
- Savings calculations

### UI/UX
- Smooth animations
- Loading states
- Error handling
- Responsive design
- Dark/light theme support

## Environment Variables

- `VITE_API_URL` - Backend API base URL (default: http://localhost:8080)

## Development

The app uses:
- Hot reload for development
- TypeScript for type safety
- ESLint for code quality
- Tailwind for consistent styling
- Framer Motion for smooth animations

Made by Nivesh Dokania
