import { createClient, SupabaseClient } from '@supabase/supabase-js';
import { config } from '../utils/config';

export interface Database {
  public: {
    Tables: {
      podcasts: {
        Row: {
          id: string;
          title: string;
          description: string | null;
          author: string;
          email: string;
          cover_image_url: string | null;
          language: string;
          category: string;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          title: string;
          description?: string | null;
          author: string;
          email: string;
          cover_image_url?: string | null;
          language?: string;
          category?: string;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          title?: string;
          description?: string | null;
          author?: string;
          email?: string;
          cover_image_url?: string | null;
          language?: string;
          category?: string;
          created_at?: string;
          updated_at?: string;
        };
      };
      episodes: {
        Row: {
          id: string;
          podcast_id: string;
          title: string;
          description: string | null;
          audio_url: string;
          duration: number | null;
          file_size: number;
          mime_type: string;
          original_filename: string;
          published: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          podcast_id: string;
          title: string;
          description?: string | null;
          audio_url: string;
          duration?: number | null;
          file_size: number;
          mime_type: string;
          original_filename: string;
          published?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          podcast_id?: string;
          title?: string;
          description?: string | null;
          audio_url?: string;
          duration?: number | null;
          file_size?: number;
          mime_type?: string;
          original_filename?: string;
          published?: boolean;
          created_at?: string;
          updated_at?: string;
        };
      };
      social_posts: {
        Row: {
          id: string;
          episode_id: string;
          platform: string;
          post_id: string | null;
          content: string;
          image_url: string | null;
          status: string;
          error: string | null;
          scheduled_at: string | null;
          posted_at: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          episode_id: string;
          platform: string;
          post_id?: string | null;
          content: string;
          image_url?: string | null;
          status?: string;
          error?: string | null;
          scheduled_at?: string | null;
          posted_at?: string | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          episode_id?: string;
          platform?: string;
          post_id?: string | null;
          content?: string;
          image_url?: string | null;
          status?: string;
          error?: string | null;
          scheduled_at?: string | null;
          posted_at?: string | null;
          created_at?: string;
        };
      };
    };
  };
}

class SupabaseService {
  private static instance: SupabaseService;
  public client: SupabaseClient<Database>;
  
  private constructor() {
    this.client = createClient<Database>(
      config.supabase.url,
      config.supabase.serviceRoleKey
    );
  }
  
  public static getInstance(): SupabaseService {
    if (!SupabaseService.instance) {
      SupabaseService.instance = new SupabaseService();
    }
    return SupabaseService.instance;
  }
  
  async createTables(): Promise<void> {
    console.log('📊 Supabase tables will be created via SQL migration');
    console.log('Run the following SQL in your Supabase Dashboard:');
    console.log(`
-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Create podcasts table
CREATE TABLE IF NOT EXISTS podcasts (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  title VARCHAR(255) NOT NULL,
  description TEXT,
  author VARCHAR(255) NOT NULL,
  email VARCHAR(255) NOT NULL,
  cover_image_url TEXT,
  language VARCHAR(10) DEFAULT 'en',
  category VARCHAR(100) DEFAULT 'Technology',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create episodes table
CREATE TABLE IF NOT EXISTS episodes (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  podcast_id UUID NOT NULL REFERENCES podcasts(id) ON DELETE CASCADE,
  title VARCHAR(255) NOT NULL,
  description TEXT,
  audio_url TEXT NOT NULL,
  duration INTEGER,
  file_size BIGINT NOT NULL,
  mime_type VARCHAR(100) NOT NULL,
  original_filename VARCHAR(255) NOT NULL,
  published BOOLEAN DEFAULT false,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create social_posts table
CREATE TABLE IF NOT EXISTS social_posts (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  episode_id UUID NOT NULL REFERENCES episodes(id) ON DELETE CASCADE,
  platform VARCHAR(50) NOT NULL,
  post_id VARCHAR(255),
  content TEXT NOT NULL,
  image_url TEXT,
  status VARCHAR(50) DEFAULT 'pending',
  error TEXT,
  scheduled_at TIMESTAMP WITH TIME ZONE,
  posted_at TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create indexes
CREATE INDEX IF NOT EXISTS idx_episodes_podcast_id ON episodes(podcast_id);
CREATE INDEX IF NOT EXISTS idx_episodes_created_at ON episodes(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_social_posts_episode_id ON social_posts(episode_id);
CREATE INDEX IF NOT EXISTS idx_social_posts_status ON social_posts(status);

-- Create updated_at trigger function
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ language 'plpgsql';

-- Create triggers
CREATE TRIGGER update_podcasts_updated_at
  BEFORE UPDATE ON podcasts
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_episodes_updated_at
  BEFORE UPDATE ON episodes
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();
    `);
  }
  
  async testConnection(): Promise<boolean> {
    try {
      // Simple connection test - just try to select from podcasts table
      const { error } = await this.client
        .from('podcasts')
        .select('id')
        .limit(1);
      
      if (error) {
        // If table doesn't exist yet, that's okay - connection is working
        if (error.code === 'PGRST116' || error.message.includes('does not exist')) {
          console.log('✅ Supabase connection successful (tables need to be created)');
          return true;
        }
        console.error('Supabase connection test failed:', error);
        return false;
      }
      
      console.log('✅ Supabase connection successful');
      return true;
    } catch (error) {
      console.error('Supabase connection test failed:', error);
      return false;
    }
  }
}

export const supabase = SupabaseService.getInstance().client;
export default SupabaseService;