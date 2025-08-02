import { NextApiRequest, NextApiResponse } from 'next';
import { EpisodeModel } from '../../../models/episode';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  try {
    switch (req.method) {
      case 'GET':
        const limit = parseInt(req.query.limit as string) || 50;
        const offset = parseInt(req.query.offset as string) || 0;
        const podcastId = req.query.podcastId as string;
        
        let episodes;
        if (podcastId) {
          episodes = await EpisodeModel.findByPodcastId(podcastId, limit, offset);
        } else {
          episodes = await EpisodeModel.findAll(limit, offset);
        }
        
        res.status(200).json({
          success: true,
          data: episodes,
          pagination: {
            limit,
            offset,
            count: episodes.length
          }
        });
        break;

      case 'POST':
        const episodeData = req.body;
        
        if (!episodeData.podcastId) {
          return res.status(400).json({
            success: false,
            error: 'Podcast ID is required'
          });
        }
        
        const episode = await EpisodeModel.create(episodeData);
        
        res.status(201).json({
          success: true,
          data: episode
        });
        break;

      default:
        res.setHeader('Allow', ['GET', 'POST']);
        res.status(405).end(`Method ${req.method} Not Allowed`);
    }
  } catch (error) {
    console.error('Episodes API error:', error);
    res.status(500).json({
      success: false,
      error: 'Internal server error'
    });
  }
}