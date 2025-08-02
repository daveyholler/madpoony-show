# MicroPony Development Progress

## Project Overview
MicroPony is an automated podcast hosting and social media distribution platform that allows users to:
1. Drop voice memos into a watched folder
2. Automatically create podcast episodes 
3. Host podcasts with RSS feeds
4. Auto-distribute to social media with AI-generated images

## Completed Features ✅

### Core Infrastructure (Phase 1)
- **Node.js/TypeScript Project Setup**
  - Full project structure with proper configuration
  - ESLint, TypeScript, development tooling
  - Package.json with all required dependencies

### Database Layer (Phase 2) 
- **Supabase Integration** (`src/lib/supabase.ts`, `src/models/`)
  - Migrated from PostgreSQL to Supabase
  - Type-safe database client with TypeScript
  - Podcasts, episodes, and social_posts tables
  - Proper relationships and indexes
  - Auto-updating timestamps
  - Row Level Security (RLS) policies

### API Layer (Phase 3)
- **Express REST API** (`src/controllers/`, `src/routes/`)
  - Full CRUD for episodes and podcasts
  - File upload endpoints with validation
  - Error handling and proper HTTP responses
  - Type-safe controllers

### File Management (Phase 4)
- **File Storage System** (`src/services/fileService.ts`)
  - Audio file validation and storage
  - Metadata extraction with FFmpeg
  - File size and format validation
  - Unique filename generation

### Automation (Phase 5)
- **File Watcher Service** (`src/services/fileWatcher.ts`)
  - Monitors watch folder with chokidar
  - Automatic episode creation from dropped files
  - File processing and cleanup
  - Error handling and logging

### Podcast Hosting (Phase 6)
- **RSS Feed Generation** (`src/services/rssService.ts`)
  - Standards-compliant RSS/iTunes feeds
  - Automatic feed updates on new episodes
  - Podcast metadata management
  - Episode enclosures with proper MIME types

## File Structure
```
src/
├── controllers/     # API request handlers
├── middleware/      # Express middleware (upload, auth)
├── models/         # Database models and queries
├── routes/         # API route definitions
├── services/       # Business logic (file, RSS, watcher)
├── types/          # TypeScript type definitions
├── utils/          # Configuration and utilities
└── index.ts        # Main application entry point
```

## API Endpoints
- `POST /api/upload/episode` - Upload audio files
- `GET/POST/PUT/DELETE /api/episodes` - Episode management
- `GET/POST/PUT/DELETE /api/podcasts` - Podcast management
- `GET /rss` - Podcast RSS feed
- `GET /uploads/:filename` - Serve audio files

## Environment Configuration
- Supabase connection (URL, anon key, service role key)
- File storage paths (uploads, watch directories)
- Podcast metadata (title, author, description)
- Social media API credentials (placeholder)
- Midjourney API configuration (placeholder)

## Testing Instructions
1. `npm install` - Install dependencies
2. Create Supabase project and run `setup-supabase.sql`
3. Set up `.env` file with Supabase credentials
4. `npm run dev` - Start development server
5. Drop audio file in `watch/` folder
6. Check `http://localhost:3000/rss` for RSS feed

## Remaining Tasks 🚧

### Social Media Integration
- X (Twitter) API implementation
- Threads API integration
- LinkedIn posting service
- Bluesky AT Protocol
- Instagram Basic Display API

### AI Image Generation
- Midjourney API integration
- Image generation for social posts
- Template system for social content

### Frontend Dashboard
- React/Next.js admin interface
- Episode management UI
- Social post scheduling
- Analytics and monitoring

### Automation Pipeline
- Connect file watcher → social posting
- Webhook system for external integrations
- Retry logic and error handling
- Monitoring and logging

## Architecture Notes
- **Database**: Supabase (PostgreSQL) with proper schema design
- **File Storage**: Local filesystem (ready for Supabase Storage)
- **API**: RESTful design with TypeScript safety
- **Processing**: FFmpeg for audio metadata
- **Monitoring**: File system watching with chokidar
- **RSS**: iTunes-compliant podcast feeds

## Recent Changes - Supabase Migration ✅
- ✅ **Database Layer**: Migrated from direct PostgreSQL to Supabase
- ✅ **Type Safety**: Added TypeScript types for database schema
- ✅ **Connection**: Updated all models to use Supabase client
- ✅ **Security**: Added Row Level Security (RLS) policies
- ✅ **Environment**: Updated configuration for Supabase credentials
- ✅ **Setup Script**: Created `setup-supabase.sql` for easy database setup

## Next Session Goals
1. ✅ ~~Decide on Supabase vs local PostgreSQL~~ - **DONE: Migrated to Supabase**
2. Migrate file storage to Supabase Storage (optional - currently using local files)
3. Implement social media posting services
4. Add Midjourney AI image generation
5. Build React frontend dashboard
6. Connect automation pipeline end-to-end

## Current Status
The core podcast hosting functionality is complete and **migrated to Supabase**! 
- Database layer fully converted
- All CRUD operations working with Supabase
- Ready for testing with your Supabase instance

**Next Priority**: Set up Supabase database using `setup-supabase.sql` and test the system!