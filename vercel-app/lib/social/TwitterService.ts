import { TwitterApi } from 'twitter-api-v2';
import { config } from '../../utils/config';
import { SocialPost, SocialPlatform, PostStatus } from '../../types';

export interface TwitterPostOptions {
  text: string;
  scheduledAt?: Date;
}

export class TwitterService {
  private client: TwitterApi | null = null;
  private isAuthenticated = false;

  constructor() {
    this.initializeClient();
  }

  private initializeClient(): void {
    const { apiKey, apiSecret, accessToken, accessTokenSecret } = config.social.twitter;

    if (!apiKey || !apiSecret) {
      console.warn('Twitter API credentials not configured');
      return;
    }

    this.client = new TwitterApi({
      appKey: apiKey,
      appSecret: apiSecret,
      accessToken: accessToken || undefined,
      accessSecret: accessTokenSecret || undefined,
    });

    this.isAuthenticated = !!(accessToken && accessTokenSecret);
  }

  async authenticate(): Promise<boolean> {
    if (!this.client) {
      throw new Error('Twitter client not initialized');
    }

    try {
      if (this.isAuthenticated) {
        const user = await this.client.v2.me();
        console.log(`✅ Twitter authenticated as @${user.data.username}`);
        return true;
      } else {
        console.log('⚠️ Twitter OAuth tokens not configured. Manual authentication required.');
        return false;
      }
    } catch (error) {
      console.error('Twitter authentication failed:', error);
      return false;
    }
  }

  async createPost(options: TwitterPostOptions): Promise<{ success: boolean; postId?: string; error?: string }> {
    if (!this.client || !this.isAuthenticated) {
      return {
        success: false,
        error: 'Twitter client not authenticated'
      };
    }

    try {
      const tweet = await this.client.v2.tweet({
        text: options.text
      });

      return {
        success: true,
        postId: tweet.data.id
      };
    } catch (error: any) {
      console.error('Failed to post to Twitter:', error);
      return {
        success: false,
        error: error.message || 'Unknown Twitter API error'
      };
    }
  }

  async deletePost(postId: string): Promise<boolean> {
    if (!this.client || !this.isAuthenticated) {
      return false;
    }

    try {
      await this.client.v2.deleteTweet(postId);
      return true;
    } catch (error) {
      console.error('Failed to delete Twitter post:', error);
      return false;
    }
  }

  getOAuthUrl(): string | null {
    if (!this.client) {
      return null;
    }

    // This would be used for OAuth flow setup
    // For now, return null as we're using app-only auth
    return null;
  }

  isConfigured(): boolean {
    const { apiKey, apiSecret } = config.social.twitter;
    return !!(apiKey && apiSecret);
  }

  isReady(): boolean {
    return this.isConfigured() && this.isAuthenticated;
  }

  getPlatform(): SocialPlatform {
    return SocialPlatform.TWITTER;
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
}