import axios from 'axios';
import { config } from '../../utils/config';
import { SocialPlatform } from '../../types';

export interface ThreadsPostOptions {
  text: string;
  scheduledAt?: Date;
}

interface ThreadsTokenResponse {
  access_token: string;
  token_type: string;
  expires_in?: number;
}

export class ThreadsService {
  private accessToken: string | null = null;
  private baseUrl = 'https://graph.threads.net';

  constructor() {
    this.accessToken = config.social.threads.accessToken || null;
  }

  async authenticate(): Promise<boolean> {
    const { appId, appSecret, accessToken } = config.social.threads;

    if (!appId || !appSecret) {
      console.warn('Threads app credentials not configured');
      return false;
    }

    if (accessToken) {
      // Verify existing token
      try {
        await this.verifyToken(accessToken);
        this.accessToken = accessToken;
        console.log('✅ Threads authenticated with existing token');
        return true;
      } catch (error) {
        console.warn('Existing Threads token invalid, requires manual OAuth flow');
      }
    }

    console.log('⚠️ Threads requires OAuth flow setup. Manual authentication required.');
    console.log('Visit: https://developers.facebook.com/docs/threads/get-started/');
    return false;
  }

  private async verifyToken(token: string): Promise<boolean> {
    try {
      const response = await axios.get(`${this.baseUrl}/v1.0/me`, {
        params: {
          access_token: token,
          fields: 'id,username'
        }
      });
      
      console.log(`✅ Threads token verified for user: ${response.data.username}`);
      return true;
    } catch (error: any) {
      console.error('Threads token verification failed:', error.response?.data || error.message);
      throw error;
    }
  }

  async createPost(options: ThreadsPostOptions): Promise<{ success: boolean; postId?: string; error?: string }> {
    if (!this.accessToken) {
      return {
        success: false,
        error: 'Threads not authenticated'
      };
    }

    try {
      // Step 1: Create a Threads Media Container
      const containerResponse = await axios.post(`${this.baseUrl}/v1.0/me/threads`, {
        media_type: 'TEXT',
        text: options.text,
        access_token: this.accessToken
      });

      const containerId = containerResponse.data.id;

      // Step 2: Publish the Threads Media Container
      const publishResponse = await axios.post(`${this.baseUrl}/v1.0/me/threads_publish`, {
        creation_id: containerId,
        access_token: this.accessToken
      });

      return {
        success: true,
        postId: publishResponse.data.id
      };
    } catch (error: any) {
      console.error('Failed to post to Threads:', error.response?.data || error.message);
      return {
        success: false,
        error: error.response?.data?.error?.message || error.message || 'Unknown Threads API error'
      };
    }
  }

  async deletePost(postId: string): Promise<boolean> {
    // Note: Threads API doesn't currently support deleting posts
    console.warn('Threads API does not support deleting posts');
    return false;
  }

  isConfigured(): boolean {
    const { appId, appSecret } = config.social.threads;
    return !!(appId && appSecret);
  }

  isReady(): boolean {
    return this.isConfigured() && !!this.accessToken;
  }

  getPlatform(): SocialPlatform {
    return SocialPlatform.THREADS;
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

  // Helper method to get OAuth URL for manual setup
  getOAuthUrl(redirectUri: string): string {
    const { appId } = config.social.threads;
    const scopes = 'threads_basic,threads_content_publish';
    
    return `https://threads.net/oauth/authorize?` +
      `client_id=${appId}&` +
      `redirect_uri=${encodeURIComponent(redirectUri)}&` +
      `scope=${scopes}&` +
      `response_type=code`;
  }

  // Method to exchange authorization code for access token
  async exchangeCodeForToken(code: string, redirectUri: string): Promise<string | null> {
    const { appId, appSecret } = config.social.threads;

    try {
      const response = await axios.post(`${this.baseUrl}/oauth/access_token`, {
        client_id: appId,
        client_secret: appSecret,
        grant_type: 'authorization_code',
        redirect_uri: redirectUri,
        code: code
      });

      const { access_token } = response.data as ThreadsTokenResponse;
      this.accessToken = access_token;
      
      console.log('✅ Threads access token obtained');
      return access_token;
    } catch (error: any) {
      console.error('Failed to exchange Threads code for token:', error.response?.data || error.message);
      return null;
    }
  }
}