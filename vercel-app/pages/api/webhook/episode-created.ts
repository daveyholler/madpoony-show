import { NextApiRequest, NextApiResponse } from 'next';
import { EpisodeModel } from '../../../models/episode';
import { PodcastModel } from '../../../models/podcast';
import { SocialMediaManager } from '../../../lib/social/SocialMediaManager';
import { config } from '../../../lib/config';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', ['POST']);
    return res.status(405).end(`Method ${req.method} Not Allowed`);
  }

  // Verify webhook secret
  const providedSecret = req.headers['x-webhook-secret'];
  if (providedSecret !== config.webhookSecret) {
    return res.status(401).json({
      success: false,
      error: 'Unauthorized'
    });
  }

  try {
    const {
      title,
      description,
      audioUrl,
      duration,
      fileSize,
      mimeType,
      originalFilename,
      podcastId
    } = req.body;

    // Validate required fields
    if (!title || !audioUrl || !fileSize || !mimeType || !originalFilename) {
      return res.status(400).json({
        success: false,
        error: 'Missing required fields'
      });
    }

    // Get or create default podcast if no podcastId provided
    let podcast;
    if (podcastId) {
      podcast = await PodcastModel.findById(podcastId);
      if (!podcast) {
        return res.status(400).json({
          success: false,
          error: 'Invalid podcast ID'
        });
      }
    } else {
      podcast = await PodcastModel.findFirst();
      if (!podcast) {
        podcast = await PodcastModel.create({
          title: config.podcast.title,
          description: config.podcast.description,
          author: config.podcast.author,
          email: config.podcast.email,
          coverImageUrl: config.podcast.coverUrl,
          language: config.podcast.language,
          category: config.podcast.category
        });
      }
    }

    // Create episode in database
    const episode = await EpisodeModel.create({
      title,
      description: description || `Episode automatically created from ${originalFilename}`,
      audioUrl,
      duration,
      fileSize,
      mimeType,
      originalFilename,
      published: true,
      podcastId: podcast.id
    });

    console.log(`✅ Episode created via webhook: ${episode.title} (${episode.id})`);

    // Trigger social media posting
    try {
      const socialManager = new SocialMediaManager();
      await socialManager.initializeServices();
      
      const socialResults = await socialManager.postToAllPlatforms({
        episodeId: episode.id,
        episodeTitle: episode.title,
        episodeUrl: episode.audioUrl
      });

      const successCount = socialResults.filter(r => r.success).length;
      console.log(`📱 Posted to ${successCount}/${socialResults.length} social platforms`);

      res.status(201).json({
        success: true,
        data: {
          episode,
          podcast,
          socialResults
        },
        message: `Episode created and posted to ${successCount} social platforms`
      });
    } catch (socialError) {
      console.error('Social media posting failed:', socialError);
      
      // Episode was created successfully, social posting failed
      res.status(201).json({
        success: true,
        data: {
          episode,
          podcast
        },
        warning: 'Episode created but social media posting failed',
        socialError: socialError instanceof Error ? socialError.message : 'Unknown social error'
      });
    }

  } catch (error) {
    console.error('Webhook episode creation error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to create episode'
    });
  }
}