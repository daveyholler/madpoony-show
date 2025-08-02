# MicroPony 🎙️

Automated podcast hosting and social media distribution platform.

## Features

- 🎵 **File Watcher**: Drop voice memos into a folder, automatically create episodes
- 📻 **Podcast Hosting**: Full podcast hosting with RSS feeds 
- 🌐 **REST API**: Complete episode and podcast management
- 📱 **Social Media**: Auto-post to X, Threads, LinkedIn, Bluesky
- 🔄 **Automation**: Seamless voice memo → podcast → social media pipeline
- 📊 **Dashboard**: Web interface for managing content

## Quick Start

### Prerequisites

- Node.js 18+
- Supabase account (free tier works great)
- FFmpeg (for audio metadata extraction)

### Installation

1. **Clone and install dependencies:**
   ```bash
   cd madpony-network
   npm install
   ```

2. **Set up Supabase:**
   - Create a new project at [supabase.com](https://supabase.com)
   - Go to Settings > API to get your Project URL and API keys
   - Run the SQL in `setup-supabase.sql` in your Supabase Dashboard > SQL Editor

3. **Set up environment:**
   ```bash
   cp .env.example .env
   # Edit .env with your Supabase credentials
   ```

4. **Create required directories:**
   ```bash
   mkdir -p uploads watch
   ```

5. **Start the server:**
   ```bash
   npm run dev
   ```

### Usage

1. **Drop audio files** into the `watch/` folder
2. **Files are automatically processed** and episodes created
3. **Access your podcast** at `http://localhost:3000/rss`
4. **Manage episodes** via the API at `http://localhost:3000/api/episodes`

## API Endpoints

### Episodes
- `GET /api/episodes` - List all episodes
- `POST /api/episodes` - Create episode
- `GET /api/episodes/:id` - Get episode
- `PUT /api/episodes/:id` - Update episode
- `DELETE /api/episodes/:id` - Delete episode

### Podcasts
- `GET /api/podcasts` - List podcasts
- `POST /api/podcasts` - Create podcast
- `GET /api/podcasts/:id` - Get podcast
- `PUT /api/podcasts/:id` - Update podcast

### Upload
- `POST /api/upload/episode` - Upload audio file

### Social Media
- `GET /api/social/platforms` - Get available platforms and status
- `POST /api/social/post` - Post to all configured platforms
- `POST /api/social/post/:platform` - Post to specific platform
- `GET /api/social/posts` - Get social media posts
- `POST /api/social/retry/:episodeId` - Retry failed posts

### RSS
- `GET /rss` - RSS feed for default podcast
- `GET /rss?podcastId=<id>` - RSS feed for specific podcast

## Configuration

Key environment variables:

```bash
# Supabase
SUPABASE_URL=https://your-project.supabase.co
SUPABASE_ANON_KEY=your-anon-key
SUPABASE_SERVICE_ROLE_KEY=your-service-key

# Directories  
UPLOAD_DIR=./uploads
WATCH_DIR=./watch

# Podcast Settings
PODCAST_TITLE="My MicroPony Podcast"
PODCAST_AUTHOR="Your Name"
PODCAST_EMAIL="your@email.com"

# Social Media APIs 
TWITTER_API_KEY=your_key
TWITTER_API_SECRET=your_secret
THREADS_APP_ID=your_app_id
THREADS_APP_SECRET=your_secret
LINKEDIN_CLIENT_ID=your_client_id
LINKEDIN_CLIENT_SECRET=your_secret
BLUESKY_HANDLE=your_handle.bsky.social
BLUESKY_PASSWORD=your_password
# ... see .env.example for all options
```

## Architecture

- **Backend**: Node.js + Express + TypeScript
- **Database**: Supabase (PostgreSQL)
- **File Processing**: FFmpeg + Chokidar
- **RSS**: RSS library for podcast feeds
- **Social**: X API v2, Threads API, LinkedIn API, Bluesky AT Protocol

## Development

```bash
# Development mode with hot reload
npm run dev

# Build for production
npm run build

# Start production server
npm start

# Lint code
npm run lint

# Type checking
npm run typecheck
```

## What Works Now

✅ **Complete Automation**: Drop voice memo → podcast episode → social media posts  
✅ **4 Social Platforms**: X, Threads, LinkedIn, Bluesky  
✅ **RSS Feeds**: Full podcast hosting  
✅ **REST API**: Complete management interface  

## Next Steps

To fully activate social media posting:

1. **Get Social Media Tokens**: Most platforms require OAuth authentication
2. **Configure Credentials**: Add tokens to your `.env` file
3. **Test Individual Platforms**: Use the API endpoints to test each service
4. **Build Frontend Dashboard**: React interface for management

## Social Media Setup Help

- **X/Twitter**: Requires OAuth 2.0 access tokens
- **Threads**: Requires Meta Developer account and business verification
- **LinkedIn**: Requires OAuth flow for posting permissions  
- **Bluesky**: Simply needs your handle and app password

Drop an audio file in the `watch/` folder to test the full automation! 🎵