import { Request, Response } from 'express';
import { PodcastModel } from '../models/podcast';

export class PodcastController {
  static async getAllPodcasts(req: Request, res: Response): Promise<void> {
    try {
      const podcasts = await PodcastModel.findAll();
      
      res.json({
        success: true,
        data: podcasts
      });
    } catch (error) {
      console.error('Error fetching podcasts:', error);
      res.status(500).json({
        success: false,
        error: 'Failed to fetch podcasts'
      });
    }
  }
  
  static async getPodcastById(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const podcast = await PodcastModel.findById(id);
      
      if (!podcast) {
        res.status(404).json({
          success: false,
          error: 'Podcast not found'
        });
        return;
      }
      
      res.json({
        success: true,
        data: podcast
      });
    } catch (error) {
      console.error('Error fetching podcast:', error);
      res.status(500).json({
        success: false,
        error: 'Failed to fetch podcast'
      });
    }
  }
  
  static async createPodcast(req: Request, res: Response): Promise<void> {
    try {
      const podcastData = req.body;
      
      if (!podcastData.title || !podcastData.author || !podcastData.email) {
        res.status(400).json({
          success: false,
          error: 'Title, author, and email are required'
        });
        return;
      }
      
      const podcast = await PodcastModel.create(podcastData);
      
      res.status(201).json({
        success: true,
        data: podcast
      });
    } catch (error) {
      console.error('Error creating podcast:', error);
      res.status(500).json({
        success: false,
        error: 'Failed to create podcast'
      });
    }
  }
  
  static async updatePodcast(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const updates = req.body;
      
      const podcast = await PodcastModel.update(id, updates);
      
      if (!podcast) {
        res.status(404).json({
          success: false,
          error: 'Podcast not found'
        });
        return;
      }
      
      res.json({
        success: true,
        data: podcast
      });
    } catch (error) {
      console.error('Error updating podcast:', error);
      res.status(500).json({
        success: false,
        error: 'Failed to update podcast'
      });
    }
  }
  
  static async deletePodcast(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const deleted = await PodcastModel.delete(id);
      
      if (!deleted) {
        res.status(404).json({
          success: false,
          error: 'Podcast not found'
        });
        return;
      }
      
      res.json({
        success: true,
        message: 'Podcast deleted successfully'
      });
    } catch (error) {
      console.error('Error deleting podcast:', error);
      res.status(500).json({
        success: false,
        error: 'Failed to delete podcast'
      });
    }
  }
}