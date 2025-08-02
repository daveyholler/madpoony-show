import dotenv from 'dotenv';
import path from 'path';

dotenv.config();

export const config = {
  // Local file system paths
  files: {
    watchDir: process.env.WATCH_DIR || './watch',
    maxFileSize: parseFileSize(process.env.MAX_FILE_SIZE || '100MB'),
  },
  
  // Supabase for file storage
  supabase: {
    url: process.env.SUPABASE_URL || '',
    anonKey: process.env.SUPABASE_ANON_KEY || '',
    serviceRoleKey: process.env.SUPABASE_SERVICE_ROLE_KEY || '',
  },
  
  // Vercel API endpoints
  api: {
    baseUrl: process.env.VERCEL_URL ? 
      `https://${process.env.VERCEL_URL}` : 
      'http://localhost:3000',
    webhookSecret: process.env.WEBHOOK_SECRET || 'micropony-webhook-secret',
  },
  
  // Daemon settings
  daemon: {
    name: 'micropony-daemon',
    logLevel: process.env.LOG_LEVEL || 'info',
    retryAttempts: 3,
    retryDelay: 5000, // 5 seconds
  }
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