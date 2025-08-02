import { Request, Response } from 'express';
import { SocialMediaManager } from '../services/social/SocialMediaManager';
import { SocialPostModel } from '../models/socialPost';
import { EpisodeModel } from '../models/episode';
import { SocialPlatform } from '../types';

export class SocialController {
  private static socialManager = new SocialMediaManager();

  static async initializeSocialServices(): Promise<void> {
    await this.socialManager.initializeServices();
  }

  static async getAvailablePlatforms(req: Request, res: Response): Promise<void> {
    try {
      const platforms = await this.socialManager.getAvailablePlatforms();
      
      res.json({
        success: true,
        data: platforms
      });
    } catch (error) {
      console.error('Error getting available platforms:', error);
      res.status(500).json({
        success: false,
        error: 'Failed to get available platforms'
      });
    }
  }

  static async postToAllPlatforms(req: Request, res: Response): Promise<void> {
    try {
      const { episodeId, customText, platforms } = req.body;

      if (!episodeId) {
        res.status(400).json({
          success: false,
          error: 'Episode ID is required'
        });
        return;
      }

      const episode = await EpisodeModel.findById(episodeId);
      if (!episode) {
        res.status(404).json({
          success: false,
          error: 'Episode not found'
        });
        return;
      }

      const results = await this.socialManager.postToAllPlatforms({
        episodeId: episode.id,
        episodeTitle: episode.title,
        episodeUrl: episode.audioUrl,
        customText,
        platforms: platforms ? platforms.map((p: string) => p as SocialPlatform) : undefined
      });

      res.json({
        success: true,
        data: results
      });
    } catch (error) {
      console.error('Error posting to platforms:', error);
      res.status(500).json({
        success: false,
        error: 'Failed to post to platforms'
      });
    }
  }

  static async postToPlatform(req: Request, res: Response): Promise<void> {
    try {
      const { platform } = req.params;
      const { episodeId, customText } = req.body;

      if (!episodeId) {
        res.status(400).json({
          success: false,
          error: 'Episode ID is required'
        });
        return;
      }

      const episode = await EpisodeModel.findById(episodeId);
      if (!episode) {
        res.status(404).json({
          success: false,
          error: 'Episode not found'
        });
        return;
      }

      const result = await this.socialManager.postToPlatform(
        platform as SocialPlatform,
        {
          episodeId: episode.id,
          episodeTitle: episode.title,
          episodeUrl: episode.audioUrl,
          customText
        }
      );

      res.json({
        success: true,
        data: result
      });
    } catch (error) {
      console.error(`Error posting to ${req.params.platform}:`, error);
      res.status(500).json({
        success: false,
        error: `Failed to post to ${req.params.platform}`
      });
    }
  }

  static async getSocialPosts(req: Request, res: Response): Promise<void> {
    try {
      const { episodeId } = req.query;

      let socialPosts;
      if (episodeId) {
        socialPosts = await SocialPostModel.findByEpisodeId(episodeId as string);
      } else {
        // For now, limit to recent posts
        socialPosts = await SocialPostModel.findByStatus('posted' as any);
      }

      res.json({
        success: true,
        data: socialPosts
      });
    } catch (error) {
      console.error('Error fetching social posts:', error);
      res.status(500).json({
        success: false,
        error: 'Failed to fetch social posts'
      });
    }
  }

  static async deleteSocialPost(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;

      const deleted = await this.socialManager.deleteSocialPost(id);

      if (deleted) {
        res.json({
          success: true,
          message: 'Social post deleted successfully'
        });
      } else {
        res.status(404).json({
          success: false,
          error: 'Social post not found or could not be deleted'
        });
      }
    } catch (error) {
      console.error('Error deleting social post:', error);
      res.status(500).json({
        success: false,
        error: 'Failed to delete social post'
      });
    }
  }

  static async retryFailedPosts(req: Request, res: Response): Promise<void> {
    try {
      const { episodeId } = req.params;

      const results = await this.socialManager.retryFailedPosts(episodeId);

      res.json({
        success: true,
        data: results,
        message: `Retried ${results.length} failed posts`
      });
    } catch (error) {
      console.error('Error retrying failed posts:', error);
      res.status(500).json({
        success: false,
        error: 'Failed to retry failed posts'
      });
    }
  }

  static async generatePreview(req: Request, res: Response): Promise<void> {
    try {
      const { episodeId, platform, customText } = req.body;

      if (!episodeId) {
        res.status(400).json({
          success: false,
          error: 'Episode ID is required'
        });
        return;
      }

      const episode = await EpisodeModel.findById(episodeId);
      if (!episode) {
        res.status(404).json({
          success: false,
          error: 'Episode not found'
        });
        return;
      }

      const previewText = customText || 
        this.socialManager.generateDefaultPostText(episode.title, episode.audioUrl);

      res.json({
        success: true,
        data: {
          platform,
          episodeTitle: episode.title,
          episodeUrl: episode.audioUrl,
          previewText
        }
      });
    } catch (error) {
      console.error('Error generating preview:', error);
      res.status(500).json({
        success: false,
        error: 'Failed to generate preview'
      });
    }
  }
}