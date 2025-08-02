import axios from 'axios';
import { config } from '../../utils/config';
import { SocialPlatform } from '../../types';

export interface LinkedInPostOptions {
  text: string;
  scheduledAt?: Date;
}

interface LinkedInTokenResponse {
  access_token: string;
  expires_in: number;
  scope: string;
}

interface LinkedInProfile {
  id: string;
  localizedFirstName: string;
  localizedLastName: string;
}

export class LinkedInService {
  private accessToken: string | null = null;
  private baseUrl = 'https://api.linkedin.com';
  private personUrn: string | null = null;

  constructor() {
    this.accessToken = config.social.linkedin.accessToken || null;
  }

  async authenticate(): Promise<boolean> {
    const { clientId, clientSecret, accessToken } = config.social.linkedin;

    if (!clientId || !clientSecret) {
      console.warn('LinkedIn client credentials not configured');
      return false;
    }

    if (accessToken) {
      try {
        await this.verifyToken(accessToken);
        this.accessToken = accessToken;
        console.log('✅ LinkedIn authenticated with existing token');
        return true;
      } catch (error) {
        console.warn('Existing LinkedIn token invalid, requires manual OAuth flow');
      }
    }

    console.log('⚠️ LinkedIn requires OAuth flow setup. Manual authentication required.');
    console.log('Visit: https://developer.linkedin.com/');
    return false;
  }

  private async verifyToken(token: string): Promise<boolean> {
    try {
      const response = await axios.get(`${this.baseUrl}/v2/people/~`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'LinkedIn-Version': '202210'
        }
      });

      this.personUrn = response.data.id;
      const { localizedFirstName, localizedLastName } = response.data;
      console.log(`✅ LinkedIn token verified for: ${localizedFirstName} ${localizedLastName}`);
      return true;
    } catch (error: any) {
      console.error('LinkedIn token verification failed:', error.response?.data || error.message);
      throw error;
    }
  }

  async createPost(options: LinkedInPostOptions): Promise<{ success: boolean; postId?: string; error?: string }> {
    if (!this.accessToken || !this.personUrn) {
      return {
        success: false,
        error: 'LinkedIn not authenticated'
      };
    }

    try {
      const postData = {
        author: `urn:li:person:${this.personUrn}`,
        lifecycleState: 'PUBLISHED',
        specificContent: {
          'com.linkedin.ugc.ShareContent': {
            shareCommentary: {
              text: options.text
            },
            shareMediaCategory: 'NONE'
          }
        },
        visibility: {
          'com.linkedin.ugc.MemberNetworkVisibility': 'PUBLIC'
        }
      };

      const response = await axios.post(`${this.baseUrl}/v2/ugcPosts`, postData, {
        headers: {
          'Authorization': `Bearer ${this.accessToken}`,
          'Content-Type': 'application/json',
          'X-Restli-Protocol-Version': '2.0.0',
          'LinkedIn-Version': '202210'
        }
      });

      // Extract post ID from the response
      const postId = response.data.id || response.headers.location?.split('/').pop();

      return {
        success: true,
        postId: postId
      };
    } catch (error: any) {
      console.error('Failed to post to LinkedIn:', error.response?.data || error.message);
      return {
        success: false,
        error: error.response?.data?.message || error.message || 'Unknown LinkedIn API error'
      };
    }
  }

  async deletePost(postId: string): Promise<boolean> {
    if (!this.accessToken) {
      return false;
    }

    try {
      await axios.delete(`${this.baseUrl}/v2/ugcPosts/${postId}`, {
        headers: {
          'Authorization': `Bearer ${this.accessToken}`,
          'LinkedIn-Version': '202210'
        }
      });
      return true;
    } catch (error) {
      console.error('Failed to delete LinkedIn post:', error);
      return false;
    }
  }

  isConfigured(): boolean {
    const { clientId, clientSecret } = config.social.linkedin;
    return !!(clientId && clientSecret);
  }

  isReady(): boolean {
    return this.isConfigured() && !!this.accessToken && !!this.personUrn;
  }

  getPlatform(): SocialPlatform {
    return SocialPlatform.LINKEDIN;
  }

  generatePostText(episodeTitle: string, episodeUrl: string): string {
    const baseUrl = process.env.NODE_ENV === 'production' ? 
      'https://your-domain.com' : 
      'http://localhost:3000';
    
    const fullUrl = `${baseUrl}${episodeUrl}`;
    
    return `🎙️ New Episode: "${episodeTitle}"

Listen now: ${fullUrl}

#podcast #micropony #content`;
  }

  // Helper method to get OAuth URL for manual setup
  getOAuthUrl(redirectUri: string, state?: string): string {
    const { clientId } = config.social.linkedin;
    const scopes = 'w_member_social r_liteprofile';
    
    const params = new URLSearchParams({
      response_type: 'code',
      client_id: clientId!,
      redirect_uri: redirectUri,
      scope: scopes
    });

    if (state) {
      params.append('state', state);
    }
    
    return `https://www.linkedin.com/oauth/v2/authorization?${params.toString()}`;
  }

  // Method to exchange authorization code for access token
  async exchangeCodeForToken(code: string, redirectUri: string): Promise<string | null> {
    const { clientId, clientSecret } = config.social.linkedin;

    try {
      const response = await axios.post('https://www.linkedin.com/oauth/v2/accessToken', {
        grant_type: 'authorization_code',
        code: code,
        client_id: clientId,
        client_secret: clientSecret,
        redirect_uri: redirectUri
      }, {
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded'
        }
      });

      const { access_token } = response.data as LinkedInTokenResponse;
      this.accessToken = access_token;
      
      // Get user profile to set personUrn
      await this.verifyToken(access_token);
      
      console.log('✅ LinkedIn access token obtained');
      return access_token;
    } catch (error: any) {
      console.error('Failed to exchange LinkedIn code for token:', error.response?.data || error.message);
      return null;
    }
  }
}