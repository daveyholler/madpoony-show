import { NextApiRequest, NextApiResponse } from 'next';
import { SocialMediaManager } from '../../../lib/social/SocialMediaManager';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'GET') {
    res.setHeader('Allow', ['GET']);
    return res.status(405).end(`Method ${req.method} Not Allowed`);
  }

  try {
    const socialManager = new SocialMediaManager();
    await socialManager.initializeServices();
    
    const platforms = await socialManager.getAvailablePlatforms();
    
    res.status(200).json({
      success: true,
      data: platforms
    });
  } catch (error) {
    console.error('Social platforms API error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to get available platforms'
    });
  }
}