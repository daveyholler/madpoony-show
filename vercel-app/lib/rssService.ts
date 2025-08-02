import RSS from 'rss';
import { PodcastModel } from '../models/podcast';
import { EpisodeModel } from '../models/episode';
import { config } from '../utils/config';

export class RSSService {
  static async generateRSSFeed(podcastId?: string): Promise<string> {
    let podcast;
    
    if (podcastId) {
      podcast = await PodcastModel.findById(podcastId);
      if (!podcast) {
        throw new Error('Podcast not found');
      }
    } else {
      podcast = await PodcastModel.findFirst();
      if (!podcast) {
        throw new Error('No podcasts found');
      }
    }
    
    const episodes = await EpisodeModel.findByPodcastId(podcast.id, 100, 0);
    const publishedEpisodes = episodes.filter(episode => episode.published);
    
    const baseUrl = `http://localhost:${config.server.port}`;
    
    const feed = new RSS({
      title: podcast.title,
      description: podcast.description,
      feed_url: `${baseUrl}/rss${podcastId ? `?podcastId=${podcastId}` : ''}`,
      site_url: baseUrl,
      image_url: podcast.coverImageUrl,
      managingEditor: `${podcast.email} (${podcast.author})`,
      webMaster: `${podcast.email} (${podcast.author})`,
      copyright: `Copyright ${new Date().getFullYear()} ${podcast.author}`,
      language: podcast.language,
      categories: [podcast.category],
      pubDate: publishedEpisodes.length > 0 ? publishedEpisodes[0].createdAt : podcast.createdAt,
      ttl: 60,
      itunesAuthor: podcast.author,
      itunesSubtitle: podcast.description,
      itunesSummary: podcast.description,
      itunesOwner: {
        name: podcast.author,
        email: podcast.email
      },
      itunesExplicit: false,
      itunesCategory: {
        text: podcast.category
      },
      itunesImage: podcast.coverImageUrl,
      itunesType: 'episodic'
    });
    
    publishedEpisodes.forEach(episode => {
      const episodeUrl = `${baseUrl}${episode.audioUrl}`;
      
      feed.item({
        title: episode.title,
        description: episode.description || '',
        url: `${baseUrl}/episodes/${episode.id}`,
        guid: episode.id,
        categories: [podcast.category],
        author: `${podcast.email} (${podcast.author})`,
        date: episode.createdAt,
        enclosure: {
          url: episodeUrl,
          type: episode.mimeType,
          size: episode.fileSize
        },
        itunesAuthor: podcast.author,
        itunesExplicit: false,
        itunesSubtitle: episode.description || episode.title,
        itunesSummary: episode.description || episode.title,
        itunesDuration: episode.duration ? this.formatDuration(episode.duration) : undefined,
        itunesEpisodeType: 'full'
      });
    });
    
    return feed.xml({ indent: true });
  }
  
  private static formatDuration(seconds: number): string {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const remainingSeconds = seconds % 60;
    
    if (hours > 0) {
      return `${hours}:${minutes.toString().padStart(2, '0')}:${remainingSeconds.toString().padStart(2, '0')}`;
    } else {
      return `${minutes}:${remainingSeconds.toString().padStart(2, '0')}`;
    }
  }
  
  static async generateRSSForAllPodcasts(): Promise<{ [podcastId: string]: string }> {
    const podcasts = await PodcastModel.findAll();
    const rssFeeds: { [podcastId: string]: string } = {};
    
    for (const podcast of podcasts) {
      try {
        rssFeeds[podcast.id] = await this.generateRSSFeed(podcast.id);
      } catch (error) {
        console.error(`Error generating RSS for podcast ${podcast.id}:`, error);
      }
    }
    
    return rssFeeds;
  }
}