import { TwitterService } from './TwitterService';
import { ThreadsService } from './ThreadsService';
import { LinkedInService } from './LinkedInService';
import { BlueskyService } from './BlueskyService';
import { SocialPostModel } from '../../models/socialPost';
import { SocialPost, SocialPlatform, PostStatus } from '../../types';

export interface SocialPostResult {
  platform: SocialPlatform;
  success: boolean;
  postId?: string;
  error?: string;
}

export interface SocialMediaPostOptions {
  episodeId: string;
  episodeTitle: string;
  episodeUrl: string;
  platforms?: SocialPlatform[];
  customText?: string;
}

export class SocialMediaManager {
  private twitterService: TwitterService;
  private threadsService: ThreadsService;
  private linkedinService: LinkedInService;
  private blueskyService: BlueskyService;

  constructor() {
    this.twitterService = new TwitterService();
    this.threadsService = new ThreadsService();
    this.linkedinService = new LinkedInService();
    this.blueskyService = new BlueskyService();
  }

  async initializeServices(): Promise<void> {
    console.log('🔗 Initializing social media services...');
    
    const results = await Promise.allSettled([
      this.twitterService.authenticate(),
      this.threadsService.authenticate(),
      this.linkedinService.authenticate(),
      this.blueskyService.authenticate()
    ]);

    results.forEach((result, index) => {
      const platforms = ['Twitter', 'Threads', 'LinkedIn', 'Bluesky'];
      if (result.status === 'fulfilled') {
        console.log(`${result.value ? '✅' : '⚠️'} ${platforms[index]} ${result.value ? 'ready' : 'not configured'}`);
      } else {
        console.log(`❌ ${platforms[index]} failed: ${result.reason}`);
      }
    });
  }

  async postToAllPlatforms(options: SocialMediaPostOptions): Promise<SocialPostResult[]> {
    const { episodeId, episodeTitle, episodeUrl, platforms, customText } = options;
    
    const targetPlatforms = platforms || [
      SocialPlatform.TWITTER,
      SocialPlatform.THREADS,
      SocialPlatform.LINKEDIN,
      SocialPlatform.BLUESKY
    ];

    const results: SocialPostResult[] = [];

    for (const platform of targetPlatforms) {
      try {
        let service: any;
        let postText: string;

        switch (platform) {
          case SocialPlatform.TWITTER:
            service = this.twitterService;
            break;
          case SocialPlatform.THREADS:
            service = this.threadsService;
            break;
          case SocialPlatform.LINKEDIN:
            service = this.linkedinService;
            break;
          case SocialPlatform.BLUESKY:
            service = this.blueskyService;
            break;
          default:
            results.push({
              platform,
              success: false,
              error: 'Unknown platform'
            });
            continue;
        }

        if (!service.isConfigured()) {
          results.push({
            platform,
            success: false,
            error: 'Platform not configured'
          });
          continue;
        }

        // Generate platform-specific post text
        postText = customText || service.generatePostText(episodeTitle, episodeUrl);

        // Create social post record in database
        const socialPost = await SocialPostModel.create({
          episodeId,
          platform,
          content: postText,
          status: PostStatus.PENDING
        });

        // Attempt to post
        const result = await service.createPost({ text: postText });

        if (result.success) {
          // Update database with success
          await SocialPostModel.update(socialPost.id, {
            status: PostStatus.POSTED,
            postId: result.postId,
            postedAt: new Date()
          });

          results.push({
            platform,
            success: true,
            postId: result.postId
          });

          console.log(`✅ Posted to ${platform}: ${result.postId}`);
        } else {
          // Update database with failure
          await SocialPostModel.update(socialPost.id, {
            status: PostStatus.FAILED,
            error: result.error
          });

          results.push({
            platform,
            success: false,
            error: result.error
          });

          console.log(`❌ Failed to post to ${platform}: ${result.error}`);
        }

      } catch (error: any) {
        results.push({
          platform,
          success: false,
          error: error.message || 'Unknown error'
        });

        console.log(`❌ Error posting to ${platform}: ${error.message}`);
      }
    }

    return results;
  }

  async postToPlatform(platform: SocialPlatform, options: SocialMediaPostOptions): Promise<SocialPostResult> {
    const results = await this.postToAllPlatforms({
      ...options,
      platforms: [platform]
    });

    return results[0];
  }

  async getAvailablePlatforms(): Promise<{ platform: SocialPlatform; configured: boolean; ready: boolean }[]> {
    return [
      {
        platform: SocialPlatform.TWITTER,
        configured: this.twitterService.isConfigured(),
        ready: this.twitterService.isReady()
      },
      {
        platform: SocialPlatform.THREADS,
        configured: this.threadsService.isConfigured(),
        ready: this.threadsService.isReady()
      },
      {
        platform: SocialPlatform.LINKEDIN,
        configured: this.linkedinService.isConfigured(),
        ready: this.linkedinService.isReady()
      },
      {
        platform: SocialPlatform.BLUESKY,
        configured: this.blueskyService.isConfigured(),
        ready: this.blueskyService.isReady()
      }
    ];
  }

  async deleteSocialPost(socialPostId: string): Promise<boolean> {
    try {
      const socialPost = await SocialPostModel.findById(socialPostId);
      if (!socialPost || !socialPost.postId) {
        return false;
      }

      let service: any;
      switch (socialPost.platform) {
        case SocialPlatform.TWITTER:
          service = this.twitterService;
          break;
        case SocialPlatform.THREADS:
          service = this.threadsService;
          break;
        case SocialPlatform.LINKEDIN:
          service = this.linkedinService;
          break;
        case SocialPlatform.BLUESKY:
          service = this.blueskyService;
          break;
        default:
          return false;
      }

      const deleted = await service.deletePost(socialPost.postId);
      
      if (deleted) {
        await SocialPostModel.delete(socialPostId);
      }

      return deleted;
    } catch (error) {
      console.error('Error deleting social post:', error);
      return false;
    }
  }

  // Helper method to generate default post text
  generateDefaultPostText(episodeTitle: string, episodeUrl: string): string {
    const baseUrl = process.env.NODE_ENV === 'production' ? 
      'https://your-domain.com' : 
      'http://localhost:3000';
    
    const fullUrl = `${baseUrl}${episodeUrl}`;
    
    return `🎙️ New Episode: "${episodeTitle}"

Listen now: ${fullUrl}

#podcast #micropony`;
  }

  // Method to retry failed posts
  async retryFailedPosts(episodeId: string): Promise<SocialPostResult[]> {
    const failedPosts = await SocialPostModel.findByEpisodeId(episodeId);
    const failedOnes = failedPosts.filter(post => post.status === PostStatus.FAILED);

    if (failedOnes.length === 0) {
      return [];
    }

    const results: SocialPostResult[] = [];

    for (const post of failedOnes) {
      // Update status to pending
      await SocialPostModel.update(post.id, {
        status: PostStatus.PENDING,
        error: null
      });

      // Retry the post
      let service: any;
      switch (post.platform) {
        case SocialPlatform.TWITTER:
          service = this.twitterService;
          break;
        case SocialPlatform.THREADS:
          service = this.threadsService;
          break;
        case SocialPlatform.LINKEDIN:
          service = this.linkedinService;
          break;
        case SocialPlatform.BLUESKY:
          service = this.blueskyService;
          break;
        default:
          continue;
      }

      const result = await service.createPost({ text: post.content });

      if (result.success) {
        await SocialPostModel.update(post.id, {
          status: PostStatus.POSTED,
          postId: result.postId,
          postedAt: new Date()
        });

        results.push({
          platform: post.platform,
          success: true,
          postId: result.postId
        });
      } else {
        await SocialPostModel.update(post.id, {
          status: PostStatus.FAILED,
          error: result.error
        });

        results.push({
          platform: post.platform,
          success: false,
          error: result.error
        });
      }
    }

    return results;
  }
}