import { NextApiRequest, NextApiResponse } from 'next';
import { EpisodeModel } from '../../../models/episode';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  const { id } = req.query;

  try {
    switch (req.method) {
      case 'GET':
        const episode = await EpisodeModel.findById(id as string);
        
        if (!episode) {
          return res.status(404).json({
            success: false,
            error: 'Episode not found'
          });
        }
        
        res.status(200).json({
          success: true,
          data: episode
        });
        break;

      case 'PUT':
        const updates = req.body;
        const updatedEpisode = await EpisodeModel.update(id as string, updates);
        
        if (!updatedEpisode) {
          return res.status(404).json({
            success: false,
            error: 'Episode not found'
          });
        }
        
        res.status(200).json({
          success: true,
          data: updatedEpisode
        });
        break;

      case 'DELETE':
        const deleted = await EpisodeModel.delete(id as string);
        
        if (!deleted) {
          return res.status(404).json({
            success: false,
            error: 'Episode not found'
          });
        }
        
        res.status(200).json({
          success: true,
          message: 'Episode deleted successfully'
        });
        break;

      default:
        res.setHeader('Allow', ['GET', 'PUT', 'DELETE']);
        res.status(405).end(`Method ${req.method} Not Allowed`);
    }
  } catch (error) {
    console.error('Episode API error:', error);
    res.status(500).json({
      success: false,
      error: 'Internal server error'
    });
  }
}