import { FileWatcherDaemon } from './services/fileWatcher';
import { config } from './config';

const daemon = new FileWatcherDaemon();

async function startDaemon(): Promise<void> {
  try {
    console.log('🚀 Starting MicroPony Local Daemon...');
    console.log(`📁 Watch Directory: ${config.files.watchDir}`);
    console.log(`🌐 API Endpoint: ${config.api.baseUrl}`);
    
    await daemon.start();
    
    console.log('✅ MicroPony daemon is running!');
    console.log('💡 Drop audio files into the watch folder to create episodes');
    
  } catch (error) {
    console.error('❌ Failed to start daemon:', error);
    process.exit(1);
  }
}

// Handle graceful shutdown
process.on('SIGTERM', async () => {
  console.log('🛑 SIGTERM received, shutting down gracefully...');
  await daemon.stop();
  process.exit(0);
});

process.on('SIGINT', async () => {
  console.log('🛑 SIGINT received, shutting down gracefully...');
  await daemon.stop();
  process.exit(0);
});

// Handle uncaught exceptions
process.on('uncaughtException', (error) => {
  console.error('💥 Uncaught Exception:', error);
  process.exit(1);
});

process.on('unhandledRejection', (reason, promise) => {
  console.error('💥 Unhandled Rejection at:', promise, 'reason:', reason);
  process.exit(1);
});

// Status endpoint for health checks
process.on('SIGUSR1', () => {
  const status = daemon.getStatus();
  console.log('📊 Daemon Status:', JSON.stringify(status, null, 2));
});

startDaemon();