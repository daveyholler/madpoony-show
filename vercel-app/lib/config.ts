// Vercel-specific configuration (no file system paths)
export const config = {
  supabase: {
    url: process.env.SUPABASE_URL || '',
    anonKey: process.env.SUPABASE_ANON_KEY || '',
    serviceRoleKey: process.env.SUPABASE_SERVICE_ROLE_KEY || '',
  },
  
  podcast: {
    title: process.env.PODCAST_TITLE || 'My MicroPony Podcast',
    description: process.env.PODCAST_DESCRIPTION || 'Automated podcast from voice memos',
    author: process.env.PODCAST_AUTHOR || 'Podcast Author',
    email: process.env.PODCAST_EMAIL || 'hello@micropony.com',
    coverUrl: process.env.PODCAST_COVER_URL,
    language: 'en',
    category: 'Technology',
  },
  
  social: {
    twitter: {
      apiKey: process.env.TWITTER_API_KEY,
      apiSecret: process.env.TWITTER_API_SECRET,
      accessToken: process.env.TWITTER_ACCESS_TOKEN,
      accessTokenSecret: process.env.TWITTER_ACCESS_TOKEN_SECRET,
    },
    threads: {
      appId: process.env.THREADS_APP_ID,
      appSecret: process.env.THREADS_APP_SECRET,
      accessToken: process.env.THREADS_ACCESS_TOKEN,
    },
    linkedin: {
      clientId: process.env.LINKEDIN_CLIENT_ID,
      clientSecret: process.env.LINKEDIN_CLIENT_SECRET,
      accessToken: process.env.LINKEDIN_ACCESS_TOKEN,
    },
    bluesky: {
      handle: process.env.BLUESKY_HANDLE,
      password: process.env.BLUESKY_PASSWORD,
    },
  },
  
  // Vercel-specific settings
  baseUrl: process.env.VERCEL_URL ? 
    `https://${process.env.VERCEL_URL}` : 
    'http://localhost:3000',
  
  // Webhook authentication for local daemon
  webhookSecret: process.env.WEBHOOK_SECRET || 'micropony-webhook-secret',
};