# MicroPony: Vercel + Local Daemon Architecture 🚀

## 🏗️ **Architecture Overview**

MicroPony is now split into two powerful components:

### 🌐 **Vercel Web App** (`/vercel-app`)
- **Next.js API Routes** - REST API for episodes, podcasts, social media
- **RSS Feed Generation** - Standards-compliant podcast feeds
- **Social Media Manager** - Automated posting to X, Threads, LinkedIn, Bluesky
- **Webhook Endpoints** - Receives notifications from local daemon
- **Future: React Dashboard** - Web interface for management

### 🖥️ **Local Daemon** (`/local-daemon`)
- **File Watcher** - Monitors your local `watch/` folder
- **Audio Processing** - FFmpeg metadata extraction
- **Supabase Storage** - Uploads files to cloud storage
- **API Client** - Communicates with Vercel app via webhooks

## 🔄 **Data Flow**

```
Voice Memo → Local Watch Folder → Local Daemon → Supabase Storage → Vercel API → Social Media
```

## 🚀 **Deployment Guide**

### **1. Deploy to Vercel**

```bash
cd vercel-app

# Install dependencies
npm install

# Configure environment variables in Vercel dashboard:
# - SUPABASE_URL
# - SUPABASE_SERVICE_ROLE_KEY
# - WEBHOOK_SECRET
# - Social media API keys

# Deploy
vercel --prod
```

### **2. Set Up Local Daemon**

```bash
cd local-daemon

# Install and setup
./scripts/daemon.sh install

# Configure environment
cp .env.example .env
# Edit .env with your Vercel URL and Supabase credentials

# Start daemon
./scripts/daemon.sh start
```

## ⚙️ **Configuration**

### **Vercel Environment Variables**
```bash
SUPABASE_URL=https://your-project.supabase.co
SUPABASE_SERVICE_ROLE_KEY=your-service-key
WEBHOOK_SECRET=your-webhook-secret
TWITTER_API_KEY=your-twitter-key
THREADS_APP_ID=your-threads-id
LINKEDIN_CLIENT_ID=your-linkedin-id
BLUESKY_HANDLE=your-handle.bsky.social
```

### **Local Daemon Environment Variables**
```bash
WATCH_DIR=./watch
SUPABASE_URL=https://your-project.supabase.co
SUPABASE_SERVICE_ROLE_KEY=your-service-key
VERCEL_URL=your-app.vercel.app
WEBHOOK_SECRET=your-webhook-secret
```

## 🎯 **How It Works**

1. **Drop Audio File** → `local-daemon/watch/` folder
2. **Local Daemon Processes** → Extracts metadata, uploads to Supabase
3. **Webhook Call** → Daemon notifies Vercel app about new episode
4. **Vercel Creates Episode** → Stores in database, generates RSS feed
5. **Social Media Magic** → Auto-posts to all configured platforms
6. **Podcast Goes Live** → Available via RSS feed immediately

## 📁 **Project Structure**

```
madpony-network/
├── vercel-app/                 # Vercel deployment
│   ├── pages/api/             # Next.js API routes
│   ├── lib/                   # Shared utilities
│   ├── models/                # Database models
│   ├── types/                 # TypeScript types
│   └── vercel.json           # Vercel config
│
├── local-daemon/             # Local file watcher
│   ├── src/                  # Daemon source code
│   ├── scripts/              # Management scripts
│   ├── ecosystem.config.js   # PM2 configuration
│   └── watch/               # Drop audio files here!
│
└── docs/                     # Documentation
```

## 🛠️ **Local Daemon Management**

```bash
# Install daemon
./scripts/daemon.sh install

# Start as background service
./scripts/daemon.sh start

# Check status
./scripts/daemon.sh status

# View logs
./scripts/daemon.sh logs

# Restart daemon
./scripts/daemon.sh restart

# Stop daemon
./scripts/daemon.sh stop
```

## 🌐 **API Endpoints**

### **Episodes**
- `GET /api/episodes` - List episodes
- `POST /api/episodes` - Create episode
- `GET /api/episodes/[id]` - Get episode details

### **Social Media**
- `GET /api/social/platforms` - Platform status
- `POST /api/social/post` - Post to all platforms

### **RSS Feed**
- `GET /api/rss` - Podcast RSS feed

### **Webhooks**
- `POST /api/webhook/episode-created` - Local daemon callback

## ✨ **Benefits of This Architecture**

### **🔥 Scalability**
- Vercel handles global API traffic
- Local daemon processes files efficiently
- Supabase provides reliable storage

### **🛡️ Security**
- Webhook authentication between daemon and Vercel
- Environment variable isolation
- Secure file storage with Supabase

### **⚡ Performance**
- Local file processing (no upload delays)
- CDN-backed API responses via Vercel
- Optimized social media posting

### **🔧 Flexibility**
- Deploy Vercel app once, run daemon anywhere
- Scale daemon instances for multiple users
- Easy environment switching (dev/prod)

## 🚨 **Troubleshooting**

### **Daemon Not Starting**
```bash
# Check logs
./scripts/daemon.sh logs

# Check environment
cat .env

# Test API connection
curl https://your-app.vercel.app/api/episodes
```

### **Files Not Processing**
- Check `watch/` folder permissions
- Verify Supabase credentials
- Check daemon logs for errors

### **Social Media Not Posting**
- Verify API credentials in Vercel environment
- Check social platform status
- Review webhook logs

## 🎉 **You Did It!**

You now have a **BEAST MODE** podcast automation system:

✅ **Global API** via Vercel  
✅ **Local File Processing** via Daemon  
✅ **Cloud Storage** via Supabase  
✅ **Social Media Distribution** via 4 platforms  
✅ **Zero-Config RSS Feeds** for podcast apps  

**Drop an audio file and watch the magic happen!** 🎙️✨