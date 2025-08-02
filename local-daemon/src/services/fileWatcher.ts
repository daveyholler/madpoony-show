import chokidar from 'chokidar';
import path from 'path';
import fs from 'fs/promises';
import { config } from '../config';
import { FileService } from './fileService';
import { StorageService } from './storageService';
import { ApiClient } from './apiClient';

export class FileWatcherDaemon {
  private watcher: chokidar.FSWatcher | null = null;
  private watchDir: string;
  private isWatching = false;
  private storageService: StorageService;
  private apiClient: ApiClient;

  constructor() {
    this.watchDir = config.files.watchDir;
    this.storageService = new StorageService();
    this.apiClient = new ApiClient();
  }

  async start(): Promise<void> {
    if (this.isWatching) {
      console.log('👀 File watcher daemon is already running');
      return;
    }

    try {
      // Ensure watch directory exists
      await this.ensureWatchDirectory();
      
      // Test API connection
      const apiConnected = await this.apiClient.testConnection();
      if (!apiConnected) {
        throw new Error('Cannot connect to Vercel API');
      }

      // Start file watcher
      this.watcher = chokidar.watch(this.watchDir, {
        ignored: /(^|[\/\\])\../, // ignore dotfiles
        persistent: true,
        awaitWriteFinish: {
          stabilityThreshold: 2000,
          pollInterval: 100
        }
      });

      this.watcher
        .on('add', (filePath) => this.handleFileEvent('add', filePath))
        .on('error', (error) => console.error('File watcher error:', error));

      this.isWatching = true;
      console.log(`👀 MicroPony daemon started - monitoring: ${this.watchDir}`);
      console.log(`🌐 Connected to API: ${config.api.baseUrl}`);

    } catch (error) {
      console.error('Failed to start file watcher daemon:', error);
      throw error;
    }
  }

  async stop(): Promise<void> {
    if (this.watcher) {
      await this.watcher.close();
      this.watcher = null;
      this.isWatching = false;
      console.log('👀 File watcher daemon stopped');
    }
  }

  private async ensureWatchDirectory(): Promise<void> {
    try {
      await fs.access(this.watchDir);
    } catch {
      await fs.mkdir(this.watchDir, { recursive: true });
      console.log(`📁 Created watch directory: ${this.watchDir}`);
    }
  }

  private async handleFileEvent(eventType: 'add', filePath: string): Promise<void> {
    try {
      const fileName = path.basename(filePath);
      console.log(`📁 File detected: ${fileName}`);

      if (eventType === 'add' && FileService.isAudioFile(filePath)) {
        await this.processNewAudioFile(filePath);
      }

    } catch (error) {
      console.error(`Error handling file event (${eventType}):`, error);
    }
  }

  private async processNewAudioFile(filePath: string): Promise<void> {
    const originalName = path.basename(filePath);
    
    try {
      console.log(`🎵 Processing audio file: ${originalName}`);

      // Extract audio metadata
      const audioMetadata = await FileService.extractAudioMetadata(filePath);
      console.log(`🔍 Extracted metadata: ${audioMetadata?.duration}s, ${audioMetadata?.format}`);

      // Upload to Supabase Storage
      console.log('📤 Uploading to Supabase Storage...');
      const uploadResult = await this.storageService.uploadAudioFile(filePath, originalName);
      console.log(`✅ Upload complete: ${uploadResult.publicUrl}`);

      // Generate episode title from filename
      const episodeTitle = path.parse(originalName).name.replace(/[-_]/g, ' ');

      // Create episode via Vercel API with retry logic
      console.log('🌐 Creating episode via API...');
      const episodeData = {
        title: episodeTitle,
        description: `Episode automatically created from ${originalName}`,
        audioUrl: uploadResult.publicUrl,
        duration: audioMetadata?.duration,
        fileSize: uploadResult.fileSize,
        mimeType: uploadResult.mimeType,
        originalFilename: originalName
      };

      const result = await this.apiClient.retryRequest(
        () => this.apiClient.createEpisode(episodeData),
        config.daemon.retryAttempts
      );

      if (result.success) {
        const episode = result.data.episode;
        const socialResults = result.data.socialResults || [];
        
        console.log(`✅ Episode created: ${episode.title} (${episode.id})`);
        console.log(`🎙️ Podcast URL: ${config.api.baseUrl}/api/rss`);
        
        if (socialResults.length > 0) {
          const successCount = socialResults.filter((r: any) => r.success).length;
          console.log(`📱 Posted to ${successCount}/${socialResults.length} social platforms`);
          
          socialResults.forEach((result: any) => {
            if (result.success) {
              console.log(`  ✅ ${result.platform}: ${result.postId}`);
            } else {
              console.log(`  ❌ ${result.platform}: ${result.error}`);
            }
          });
        }
      }

      // Clean up local file
      await fs.unlink(filePath);
      console.log(`🗑️  Removed local file: ${originalName}`);

    } catch (error) {
      console.error(`❌ Error processing ${originalName}:`, error);
      
      // Don't delete the file if processing failed
      console.log(`⚠️  Keeping local file due to error: ${originalName}`);
    }
  }

  getStatus(): {
    isWatching: boolean;
    watchDir: string;
    apiBaseUrl: string;
  } {
    return {
      isWatching: this.isWatching,
      watchDir: this.watchDir,
      apiBaseUrl: config.api.baseUrl
    };
  }
}