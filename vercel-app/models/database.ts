import { Pool, PoolClient } from 'pg';
import { config } from '../utils/config';

class Database {
  private pool: Pool;
  
  constructor() {
    this.pool = new Pool({
      host: config.database.host,
      port: config.database.port,
      database: config.database.name,
      user: config.database.user,
      password: config.database.password,
      max: 20,
      idleTimeoutMillis: 30000,
      connectionTimeoutMillis: 2000,
    });
    
    this.pool.on('error', (err) => {
      console.error('Unexpected error on idle client', err);
      process.exit(-1);
    });
  }
  
  async query(text: string, params?: unknown[]): Promise<any> {
    const client = await this.pool.connect();
    try {
      const result = await client.query(text, params);
      return result;
    } finally {
      client.release();
    }
  }
  
  async getClient(): Promise<PoolClient> {
    return this.pool.connect();
  }
  
  async close(): Promise<void> {
    await this.pool.end();
  }
  
  async createTables(): Promise<void> {
    const client = await this.getClient();
    
    try {
      await client.query('BEGIN');
      
      await client.query(`
        CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
      `);
      
      await client.query(`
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
      `);
      
      await client.query(`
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
      `);
      
      await client.query(`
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
      `);
      
      await client.query(`
        CREATE INDEX IF NOT EXISTS idx_episodes_podcast_id ON episodes(podcast_id);
        CREATE INDEX IF NOT EXISTS idx_episodes_created_at ON episodes(created_at DESC);
        CREATE INDEX IF NOT EXISTS idx_social_posts_episode_id ON social_posts(episode_id);
        CREATE INDEX IF NOT EXISTS idx_social_posts_status ON social_posts(status);
      `);
      
      await client.query(`
        CREATE OR REPLACE FUNCTION update_updated_at_column()
        RETURNS TRIGGER AS $$
        BEGIN
          NEW.updated_at = NOW();
          RETURN NEW;
        END;
        $$ language 'plpgsql';
      `);
      
      await client.query(`
        DROP TRIGGER IF EXISTS update_podcasts_updated_at ON podcasts;
        CREATE TRIGGER update_podcasts_updated_at
          BEFORE UPDATE ON podcasts
          FOR EACH ROW
          EXECUTE FUNCTION update_updated_at_column();
      `);
      
      await client.query(`
        DROP TRIGGER IF EXISTS update_episodes_updated_at ON episodes;
        CREATE TRIGGER update_episodes_updated_at
          BEFORE UPDATE ON episodes
          FOR EACH ROW
          EXECUTE FUNCTION update_updated_at_column();
      `);
      
      await client.query('COMMIT');
      console.log('Database tables created successfully');
      
    } catch (error) {
      await client.query('ROLLBACK');
      console.error('Error creating database tables:', error);
      throw error;
    } finally {
      client.release();
    }
  }
}

export const db = new Database();
export default Database;