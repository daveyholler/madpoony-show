import dotenv from 'dotenv';
import path from 'path';

dotenv.config();

export const config = {
  server: {
    port: parseInt(process.env.PORT || '3000', 10),
    nodeEnv: process.env.NODE_ENV || 'development',
  },
  
  supabase: {
    url: process.env.SUPABASE_URL || '',
    anonKey: process.env.SUPABASE_ANON_KEY || '',
    serviceRoleKey: process.env.SUPABASE_SERVICE_ROLE_KEY || '',
  },
  
  files: {
    uploadDir: process.env.UPLOAD_DIR || './uploads',
    watchDir: process.env.WATCH_DIR || './watch',
    maxFileSize: parseFileSize(process.env.MAX_FILE_SIZE || '100MB'),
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
};

function parseFileSize(sizeStr: string): number {
  const units: { [key: string]: number } = {
    B: 1,
    KB: 1024,
    MB: 1024 * 1024,
    GB: 1024 * 1024 * 1024,
  };
  
  const match = sizeStr.match(/^(\d+(?:\.\d+)?)\s*(B|KB|MB|GB)$/i);
  if (!match) {
    throw new Error(`Invalid file size format: ${sizeStr}`);
  }
  
  const [, size, unit] = match;
  return parseFloat(size) * units[unit.toUpperCase()];
}