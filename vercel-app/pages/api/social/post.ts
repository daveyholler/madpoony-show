import { NextApiRequest, NextApiResponse } from 'next';
import { SocialMediaManager } from '../../../lib/social/SocialMediaManager';
import { EpisodeModel } from '../../../models/episode';
import { SocialPlatform } from '../../../types';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', ['POST']);
    return res.status(405).end(`Method ${req.method} Not Allowed`);
  }

  try {
    const { episodeId, customText, platforms } = req.body;

    if (!episodeId) {
      return res.status(400).json({
        success: false,
        error: 'Episode ID is required'
      });
    }

    const episode = await EpisodeModel.findById(episodeId);
    if (!episode) {
      return res.status(404).json({
        success: false,
        error: 'Episode not found'
      });
    }

    const socialManager = new SocialMediaManager();
    await socialManager.initializeServices();

    const results = await socialManager.postToAllPlatforms({
      episodeId: episode.id,
      episodeTitle: episode.title,
      episodeUrl: episode.audioUrl,
      customText,
      platforms: platforms ? platforms.map((p: string) => p as SocialPlatform) : undefined
    });

    res.status(200).json({
      success: true,
      data: results
    });
  } catch (error) {
    console.error('Social post API error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to post to platforms'
    });
  }
}