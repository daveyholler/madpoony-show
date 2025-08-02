import { supabase } from '../lib/supabase';
import { Podcast } from '../types';

export class PodcastModel {
  static async create(podcastData: Omit<Podcast, 'id' | 'createdAt' | 'updatedAt'>): Promise<Podcast> {
    const { data, error } = await supabase
      .from('podcasts')
      .insert({
        title: podcastData.title,
        description: podcastData.description,
        author: podcastData.author,
        email: podcastData.email,
        cover_image_url: podcastData.coverImageUrl,
        language: podcastData.language,
        category: podcastData.category
      })
      .select()
      .single();
    
    if (error) {
      throw new Error(`Failed to create podcast: ${error.message}`);
    }
    
    return this.mapRowToPodcast(data);
  }
  
  static async findById(id: string): Promise<Podcast | null> {
    const { data, error } = await supabase
      .from('podcasts')
      .select('*')
      .eq('id', id)
      .single();
    
    if (error || !data) {
      return null;
    }
    
    return this.mapRowToPodcast(data);
  }
  
  static async findAll(): Promise<Podcast[]> {
    const { data, error } = await supabase
      .from('podcasts')
      .select('*')
      .order('created_at', { ascending: false });
    
    if (error) {
      throw new Error(`Failed to fetch podcasts: ${error.message}`);
    }
    
    return data.map(this.mapRowToPodcast);
  }
  
  static async findFirst(): Promise<Podcast | null> {
    const { data, error } = await supabase
      .from('podcasts')
      .select('*')
      .order('created_at', { ascending: true })
      .limit(1);
    
    if (error || !data || data.length === 0) {
      return null;
    }
    
    return this.mapRowToPodcast(data[0]);
  }
  
  static async update(id: string, updates: Partial<Podcast>): Promise<Podcast | null> {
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
      .from('podcasts')
      .update(updateData)
      .eq('id', id)
      .select()
      .single();
    
    if (error || !data) {
      return null;
    }
    
    return this.mapRowToPodcast(data);
  }
  
  static async delete(id: string): Promise<boolean> {
    const { error } = await supabase
      .from('podcasts')
      .delete()
      .eq('id', id);
    
    return !error;
  }
  
  private static mapRowToPodcast(row: any): Podcast {
    return {
      id: row.id,
      title: row.title,
      description: row.description,
      author: row.author,
      email: row.email,
      coverImageUrl: row.cover_image_url,
      language: row.language,
      category: row.category,
      createdAt: row.created_at,
      updatedAt: row.updated_at,
    };
  }
}