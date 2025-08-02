# MicroPony Quick Start 🚀

## 🎯 **5-Minute Setup**

### **Step 1: Deploy to Vercel** (2 minutes)

```bash
cd vercel-app
npm install
vercel --prod
```

Add these environment variables in Vercel dashboard:
- `SUPABASE_URL` - Your Supabase project URL
- `SUPABASE_SERVICE_ROLE_KEY` - Your service role key
- `WEBHOOK_SECRET` - Any secure random string

### **Step 2: Setup Local Daemon** (2 minutes)

```bash
cd local-daemon
./scripts/daemon.sh install
cp .env.example .env
```

Edit `.env` with your Vercel URL:
```bash
VERCEL_URL=your-app.vercel.app
SUPABASE_URL=https://your-project.supabase.co
SUPABASE_SERVICE_ROLE_KEY=your-service-key
WEBHOOK_SECRET=same-as-vercel
```

### **Step 3: Start the Magic** (1 minute)

```bash
# Start daemon
./scripts/daemon.sh start

# Drop audio file
cp your-voice-memo.m4a watch/
```

## 🎉 **That's It!**

Your audio file will be:
1. ✅ Processed and uploaded to Supabase
2. ✅ Added to your podcast RSS feed
3. ✅ Posted to social media (if configured)
4. ✅ Available worldwide instantly

## 📱 **Add Social Media** (Optional)

Add these to your Vercel environment:
```bash
TWITTER_API_KEY=your-key
TWITTER_API_SECRET=your-secret
BLUESKY_HANDLE=your-handle.bsky.social
BLUESKY_PASSWORD=your-password
```

## 🎙️ **Your Podcast URLs**

- **RSS Feed**: `https://your-app.vercel.app/api/rss`
- **API**: `https://your-app.vercel.app/api/episodes`
- **Episodes**: Auto-uploaded to Supabase Storage

## 🛠️ **Daemon Commands**

```bash
./scripts/daemon.sh status    # Check if running
./scripts/daemon.sh logs      # View logs
./scripts/daemon.sh restart   # Restart daemon
./scripts/daemon.sh stop      # Stop daemon
```

**You're live! Drop audio files and watch the automation magic! ✨**