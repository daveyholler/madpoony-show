import { NextApiRequest, NextApiResponse } from 'next';
import { RSSService } from '../../lib/rssService';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'GET') {
    res.setHeader('Allow', ['GET']);
    return res.status(405).end(`Method ${req.method} Not Allowed`);
  }

  try {
    const podcastId = req.query.podcastId as string;
    
    const rssXml = await RSSService.generateRSSFeed(podcastId);
    
    res.setHeader('Content-Type', 'application/rss+xml; charset=UTF-8');
    res.setHeader('Cache-Control', 'public, max-age=3600');
    
    res.status(200).send(rssXml);
  } catch (error) {
    console.error('RSS API error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to generate RSS feed'
    });
  }
}