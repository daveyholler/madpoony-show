import { Request, Response } from 'express';
import { RSSService } from '../services/rssService';

export class RSSController {
  static async getRSSFeed(req: Request, res: Response): Promise<void> {
    try {
      const podcastId = req.query.podcastId as string;
      
      const rssXml = await RSSService.generateRSSFeed(podcastId);
      
      res.set({
        'Content-Type': 'application/rss+xml; charset=UTF-8',
        'Cache-Control': 'public, max-age=3600'
      });
      
      res.send(rssXml);
      
    } catch (error) {
      console.error('Error generating RSS feed:', error);
      res.status(500).json({
        success: false,
        error: 'Failed to generate RSS feed'
      });
    }
  }
  
  static async getAllRSSFeeds(req: Request, res: Response): Promise<void> {
    try {
      const rssFeeds = await RSSService.generateRSSForAllPodcasts();
      
      res.json({
        success: true,
        data: rssFeeds
      });
      
    } catch (error) {
      console.error('Error generating RSS feeds:', error);
      res.status(500).json({
        success: false,
        error: 'Failed to generate RSS feeds'
      });
    }
  }
}