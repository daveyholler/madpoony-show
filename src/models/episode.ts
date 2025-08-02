import { supabase } from '../lib/supabase';
import { Episode } from '../types';

export class EpisodeModel {
  static async create(episodeData: Omit<Episode, 'id' | 'createdAt' | 'updatedAt'>): Promise<Episode> {
    const { data, error } = await supabase
      .from('episodes')
      .insert({
        podcast_id: episodeData.podcastId,
        title: episodeData.title,
        description: episodeData.description,
        audio_url: episodeData.audioUrl,
        duration: episodeData.duration,
        file_size: episodeData.fileSize,
        mime_type: episodeData.mimeType,
        original_filename: episodeData.originalFilename,
        published: episodeData.published
      })
      .select()
      .single();
    
    if (error) {
      throw new Error(`Failed to create episode: ${error.message}`);
    }
    
    return this.mapRowToEpisode(data);
  }
  
  static async findById(id: string): Promise<Episode | null> {
    const { data, error } = await supabase
      .from('episodes')
      .select('*')
      .eq('id', id)
      .single();
    
    if (error || !data) {
      return null;
    }
    
    return this.mapRowToEpisode(data);
  }
  
  static async findByPodcastId(podcastId: string, limit = 50, offset = 0): Promise<Episode[]> {
    const { data, error } = await supabase
      .from('episodes')
      .select('*')
      .eq('podcast_id', podcastId)
      .order('created_at', { ascending: false })
      .range(offset, offset + limit - 1);
    
    if (error) {
      throw new Error(`Failed to fetch episodes: ${error.message}`);
    }
    
    return data.map(this.mapRowToEpisode);
  }
  
  static async findAll(limit = 50, offset = 0): Promise<Episode[]> {
    const { data, error } = await supabase
      .from('episodes')
      .select('*')
      .order('created_at', { ascending: false })
      .range(offset, offset + limit - 1);
    
    if (error) {
      throw new Error(`Failed to fetch episodes: ${error.message}`);
    }
    
    return data.map(this.mapRowToEpisode);
  }
  
  static async update(id: string, updates: Partial<Episode>): Promise<Episode | null> {
    const updateData: any = {};
    
    for (const [key, value] of Object.entries(updates)) {
      if (key !== 'id' && key !== 'createdAt' && key !== 'updatedAt') {
        const dbField = key.replace(/([A-Z])/g, '_$1').toLowerCase();
        updateData[dbField] = value;
      }
    }
    
    if (Object.keys(updateData).length === 0) {
      return this.findById(id);
    }
    
    const { data, error } = await supabase
      .from('episodes')
      .update(updateData)
      .eq('id', id)
      .select()
      .single();
    
    if (error || !data) {
      return null;
    }
    
    return this.mapRowToEpisode(data);
  }
  
  static async delete(id: string): Promise<boolean> {
    const { error } = await supabase
      .from('episodes')
      .delete()
      .eq('id', id);
    
    return !error;
  }
  
  private static mapRowToEpisode(row: any): Episode {
    return {
      id: row.id,
      podcastId: row.podcast_id,
      title: row.title,
      description: row.description,
      audioUrl: row.audio_url,
      duration: row.duration,
      fileSize: row.file_size,
      mimeType: row.mime_type,
      originalFilename: row.original_filename,
      published: row.published,
      createdAt: row.created_at,
      updatedAt: row.updated_at,
    };
  }
}