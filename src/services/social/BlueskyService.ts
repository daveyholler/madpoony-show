import { BskyAgent } from '@atproto/api';
import { config } from '../../utils/config';
import { SocialPlatform } from '../../types';

export interface BlueskyPostOptions {
  text: string;
  scheduledAt?: Date;
}

export class BlueskyService {
  private agent: BskyAgent;
  private isAuthenticated = false;

  constructor() {
    this.agent = new BskyAgent({
      service: 'https://bsky.social'
    });
  }

  async authenticate(): Promise<boolean> {
    const { handle, password } = config.social.bluesky;

    if (!handle || !password) {
      console.warn('Bluesky credentials not configured');
      return false;
    }

    try {
      await this.agent.login({
        identifier: handle,
        password: password
      });

      this.isAuthenticated = true;
      console.log(`✅ Bluesky authenticated as @${handle}`);
      return true;
    } catch (error: any) {
      console.error('Bluesky authentication failed:', error);
      this.isAuthenticated = false;
      return false;
    }
  }

  async createPost(options: BlueskyPostOptions): Promise<{ success: boolean; postId?: string; error?: string }> {
    if (!this.isAuthenticated) {
      const authSuccess = await this.authenticate();
      if (!authSuccess) {
        return {
          success: false,
          error: 'Bluesky authentication failed'
        };
      }
    }

    try {
      const response = await this.agent.post({
        text: options.text,
        createdAt: new Date().toISOString()
      });

      return {
        success: true,
        postId: response.uri
      };
    } catch (error: any) {
      console.error('Failed to post to Bluesky:', error);
      return {
        success: false,
        error: error.message || 'Unknown Bluesky API error'
      };
    }
  }

  async deletePost(postId: string): Promise<boolean> {
    if (!this.isAuthenticated) {
      return false;
    }

    try {
      // Parse the AT URI to get the rkey
      const uri = postId;
      await this.agent.deletePost(uri);
      return true;
    } catch (error) {
      console.error('Failed to delete Bluesky post:', error);
      return false;
    }
  }

  isConfigured(): boolean {
    const { handle, password } = config.social.bluesky;
    return !!(handle && password);
  }

  isReady(): boolean {
    return this.isConfigured() && this.isAuthenticated;
  }

  getPlatform(): SocialPlatform {
    return SocialPlatform.BLUESKY;
  }

  generatePostText(episodeTitle: string, episodeUrl: string): string {
    const baseUrl = process.env.NODE_ENV === 'production' ? 
      'https://your-domain.com' : 
      'http://localhost:3000';
    
    const fullUrl = `${baseUrl}${episodeUrl}`;
    
    return `🎙️ New Episode: "${episodeTitle}"

Listen now: ${fullUrl}

#podcast #micropony`;
  }

  // Utility method to check authentication status
  getAuthStatus(): { isAuthenticated: boolean; handle?: string } {
    return {
      isAuthenticated: this.isAuthenticated,
      handle: this.isAuthenticated ? config.social.bluesky.handle : undefined
    };
  }
}