import { Request, Response } from 'express';
import { EpisodeModel } from '../models/episode';
import { PodcastModel } from '../models/podcast';

export class EpisodeController {
  static async getAllEpisodes(req: Request, res: Response): Promise<void> {
    try {
      const limit = parseInt(req.query.limit as string) || 50;
      const offset = parseInt(req.query.offset as string) || 0;
      const podcastId = req.query.podcastId as string;
      
      let episodes;
      if (podcastId) {
        episodes = await EpisodeModel.findByPodcastId(podcastId, limit, offset);
      } else {
        episodes = await EpisodeModel.findAll(limit, offset);
      }
      
      res.json({
        success: true,
        data: episodes,
        pagination: {
          limit,
          offset,
          count: episodes.length
        }
      });
    } catch (error) {
      console.error('Error fetching episodes:', error);
      res.status(500).json({
        success: false,
        error: 'Failed to fetch episodes'
      });
    }
  }
  
  static async getEpisodeById(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const episode = await EpisodeModel.findById(id);
      
      if (!episode) {
        res.status(404).json({
          success: false,
          error: 'Episode not found'
        });
        return;
      }
      
      res.json({
        success: true,
        data: episode
      });
    } catch (error) {
      console.error('Error fetching episode:', error);
      res.status(500).json({
        success: false,
        error: 'Failed to fetch episode'
      });
    }
  }
  
  static async createEpisode(req: Request, res: Response): Promise<void> {
    try {
      const episodeData = req.body;
      
      if (!episodeData.podcastId) {
        res.status(400).json({
          success: false,
          error: 'Podcast ID is required'
        });
        return;
      }
      
      const podcast = await PodcastModel.findById(episodeData.podcastId);
      if (!podcast) {
        res.status(400).json({
          success: false,
          error: 'Invalid podcast ID'
        });
        return;
      }
      
      const episode = await EpisodeModel.create(episodeData);
      
      res.status(201).json({
        success: true,
        data: episode
      });
    } catch (error) {
      console.error('Error creating episode:', error);
      res.status(500).json({
        success: false,
        error: 'Failed to create episode'
      });
    }
  }
  
  static async updateEpisode(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const updates = req.body;
      
      const episode = await EpisodeModel.update(id, updates);
      
      if (!episode) {
        res.status(404).json({
          success: false,
          error: 'Episode not found'
        });
        return;
      }
      
      res.json({
        success: true,
        data: episode
      });
    } catch (error) {
      console.error('Error updating episode:', error);
      res.status(500).json({
        success: false,
        error: 'Failed to update episode'
      });
    }
  }
  
  static async deleteEpisode(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const deleted = await EpisodeModel.delete(id);
      
      if (!deleted) {
        res.status(404).json({
          success: false,
          error: 'Episode not found'
        });
        return;
      }
      
      res.json({
        success: true,
        message: 'Episode deleted successfully'
      });
    } catch (error) {
      console.error('Error deleting episode:', error);
      res.status(500).json({
        success: false,
        error: 'Failed to delete episode'
      });
    }
  }
}