import chokidar from 'chokidar';
import path from 'path';
import { config } from '../utils/config';
import { FileService } from './fileService';
import { EpisodeModel } from '../models/episode';
import { PodcastModel } from '../models/podcast';
import { SocialMediaManager } from './social/SocialMediaManager';
import { FileWatchEvent } from '../types';

export class FileWatcherService {
  private watcher: chokidar.FSWatcher | null = null;
  private watchDir: string;
  private isWatching = false;
  private socialManager: SocialMediaManager;
  
  constructor() {
    this.watchDir = config.files.watchDir;
    this.socialManager = new SocialMediaManager();
  }
  
  async start(): Promise<void> {
    if (this.isWatching) {
      console.log('👀 File watcher is already running');
      return;
    }
    
    try {
      await this.ensureWatchDirectory();
      
      this.watcher = chokidar.watch(this.watchDir, {
        ignored: /(^|[\/\\])\../, 
        persistent: true,
        awaitWriteFinish: {
          stabilityThreshold: 2000,
          pollInterval: 100
        }
      });
      
      this.watcher
        .on('add', (filePath) => this.handleFileEvent('add', filePath))
        .on('change', (filePath) => this.handleFileEvent('change', filePath))
        .on('unlink', (filePath) => this.handleFileEvent('unlink', filePath))
        .on('error', (error) => console.error('File watcher error:', error));
      
      this.isWatching = true;
      console.log(`👀 File watcher started - monitoring: ${this.watchDir}`);
      
    } catch (error) {
      console.error('Failed to start file watcher:', error);
      throw error;
    }
  }
  
  async stop(): Promise<void> {
    if (this.watcher) {
      await this.watcher.close();
      this.watcher = null;
      this.isWatching = false;
      console.log('👀 File watcher stopped');
    }
  }
  
  private async ensureWatchDirectory(): Promise<void> {
    const fs = await import('fs/promises');
    try {
      await fs.access(this.watchDir);
    } catch {
      await fs.mkdir(this.watchDir, { recursive: true });
      console.log(`📁 Created watch directory: ${this.watchDir}`);
    }
  }
  
  private async handleFileEvent(eventType: 'add' | 'change' | 'unlink', filePath: string): Promise<void> {
    try {
      const event: FileWatchEvent = {
        filePath,
        eventType,
        timestamp: new Date()
      };
      
      console.log(`📁 File ${eventType}: ${path.basename(filePath)}`);
      
      if (eventType === 'add' && FileService.isAudioFile(filePath)) {
        await this.processNewAudioFile(filePath);
      } else if (eventType === 'unlink') {
        console.log(`🗑️  File removed: ${path.basename(filePath)}`);
      }
      
    } catch (error) {
      console.error(`Error handling file event (${eventType}):`, error);
    }
  }
  
  private async processNewAudioFile(filePath: string): Promise<void> {
    try {
      console.log(`🎵 Processing new audio file: ${path.basename(filePath)}`);
      
      let podcast = await PodcastModel.findFirst();
      if (!podcast) {
        podcast = await PodcastModel.create({
          title: config.podcast.title,
          description: config.podcast.description,
          author: config.podcast.author,
          email: config.podcast.email,
          coverImageUrl: config.podcast.coverUrl,
          language: config.podcast.language,
          category: config.podcast.category
        });
        console.log(`📻 Created default podcast: ${podcast.title}`);
      }
      
      const originalName = path.basename(filePath);
      const savedFile = await FileService.saveFile(filePath, originalName);
      
      const audioMetadata = await FileService.extractAudioMetadata(savedFile.savedPath);
      
      const episode = await EpisodeModel.create({
        title: path.parse(originalName).name.replace(/[-_]/g, ' '),
        description: `Episode automatically created from ${originalName}`,
        audioUrl: savedFile.publicUrl,
        duration: audioMetadata?.duration,
        fileSize: savedFile.fileSize,
        mimeType: savedFile.mimeType,
        originalFilename: originalName,
        published: true,
        podcastId: podcast.id
      });
      
      console.log(`✅ Created episode: ${episode.title} (${episode.id})`);
      console.log(`🔗 Episode URL: http://localhost:${config.server.port}${episode.audioUrl}`);
      
      // Post to social media platforms
      try {
        console.log('📱 Posting to social media...');
        const socialResults = await this.socialManager.postToAllPlatforms({
          episodeId: episode.id,
          episodeTitle: episode.title,
          episodeUrl: episode.audioUrl
        });
        
        const successCount = socialResults.filter(r => r.success).length;
        const totalCount = socialResults.length;
        console.log(`📱 Posted to ${successCount}/${totalCount} social platforms`);
        
        socialResults.forEach(result => {
          if (result.success) {
            console.log(`  ✅ ${result.platform}: ${result.postId}`);
          } else {
            console.log(`  ❌ ${result.platform}: ${result.error}`);
          }
        });
      } catch (error) {
        console.error('📱 Social media posting failed:', error);
      }
      
      const fs = await import('fs/promises');
      await fs.unlink(filePath);
      console.log(`🗑️  Removed original file: ${originalName}`);
      
    } catch (error) {
      console.error('Error processing audio file:', error);
    }
  }
  
  getStatus(): { isWatching: boolean; watchDir: string } {
    return {
      isWatching: this.isWatching,
      watchDir: this.watchDir
    };
  }
}