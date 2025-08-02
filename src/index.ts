import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import path from 'path';
import { config } from './utils/config';
import SupabaseService from './lib/supabase';
import { FileWatcherService } from './services/fileWatcher';
import { SocialController } from './controllers/socialController';
import apiRoutes from './routes';
import rssRoutes from './routes/rss';

const app = express();

app.use(helmet());
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use('/uploads', express.static(path.resolve(config.files.uploadDir)));
app.use('/api', apiRoutes);
app.use('/rss', rssRoutes);

app.get('/health', (req, res) => {
  res.json({ 
    status: 'ok', 
    timestamp: new Date().toISOString(),
    service: 'MicroPony API'
  });
});

app.get('/', (req, res) => {
  res.json({
    message: 'Welcome to MicroPony - Automated Podcast Hosting',
    version: '1.0.0',
    endpoints: {
      health: '/health',
      episodes: '/api/episodes',
      podcasts: '/api/podcasts',
      rss: '/rss'
    }
  });
});

async function startServer(): Promise<void> {
  try {
    const supabaseService = SupabaseService.getInstance();
    const connected = await supabaseService.testConnection();
    
    if (!connected) {
      throw new Error('Failed to connect to Supabase');
    }
    
    await supabaseService.createTables();
    
    const fileWatcher = new FileWatcherService();
    await fileWatcher.start();
    
    await SocialController.initializeSocialServices();
    
    const server = app.listen(config.server.port, () => {
      console.log(`🎙️  MicroPony server running on port ${config.server.port}`);
      console.log(`🗄️  Connected to Supabase: ${config.supabase.url}`);
      console.log(`📁 Upload directory: ${config.files.uploadDir}`);
      console.log(`👀 Watch directory: ${config.files.watchDir}`);
      console.log(`🌐 Server URL: http://localhost:${config.server.port}`);
    });

    process.on('SIGTERM', () => {
      console.log('SIGTERM received, shutting down gracefully');
      server.close(async () => {
        await fileWatcher.stop();
        console.log('Server closed');
        process.exit(0);
      });
    });
    
  } catch (error) {
    console.error('Failed to start server:', error);
    process.exit(1);
  }
}

startServer();

export default app;