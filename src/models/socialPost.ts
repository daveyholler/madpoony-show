import { supabase } from '../lib/supabase';
import { SocialPost, SocialPlatform, PostStatus } from '../types';

export class SocialPostModel {
  static async create(postData: Omit<SocialPost, 'id' | 'createdAt'>): Promise<SocialPost> {
    const { data, error } = await supabase
      .from('social_posts')
      .insert({
        episode_id: postData.episodeId,
        platform: postData.platform,
        post_id: postData.postId,
        content: postData.content,
        image_url: postData.imageUrl,
        status: postData.status,
        error: postData.error,
        scheduled_at: postData.scheduledAt?.toISOString(),
        posted_at: postData.postedAt?.toISOString()
      })
      .select()
      .single();
    
    if (error) {
      throw new Error(`Failed to create social post: ${error.message}`);
    }
    
    return this.mapRowToSocialPost(data);
  }
  
  static async findById(id: string): Promise<SocialPost | null> {
    const { data, error } = await supabase
      .from('social_posts')
      .select('*')
      .eq('id', id)
      .single();
    
    if (error || !data) {
      return null;
    }
    
    return this.mapRowToSocialPost(data);
  }
  
  static async findByEpisodeId(episodeId: string): Promise<SocialPost[]> {
    const { data, error } = await supabase
      .from('social_posts')
      .select('*')
      .eq('episode_id', episodeId)
      .order('created_at', { ascending: false });
    
    if (error) {
      throw new Error(`Failed to fetch social posts: ${error.message}`);
    }
    
    return data.map(this.mapRowToSocialPost);
  }
  
  static async findByStatus(status: PostStatus): Promise<SocialPost[]> {
    const { data, error } = await supabase
      .from('social_posts')
      .select('*')
      .eq('status', status)
      .order('created_at', { ascending: true });
    
    if (error) {
      throw new Error(`Failed to fetch social posts by status: ${error.message}`);
    }
    
    return data.map(this.mapRowToSocialPost);
  }
  
  static async findScheduledPosts(): Promise<SocialPost[]> {
    const { data, error } = await supabase
      .from('social_posts')
      .select('*')
      .eq('status', 'scheduled')
      .lte('scheduled_at', new Date().toISOString())
      .order('scheduled_at', { ascending: true });
    
    if (error) {
      throw new Error(`Failed to fetch scheduled posts: ${error.message}`);
    }
    
    return data.map(this.mapRowToSocialPost);
  }
  
  static async update(id: string, updates: Partial<SocialPost>): Promise<SocialPost | null> {
    const updateData: any = {};
    
    for (const [key, value] of Object.entries(updates)) {
      if (key !== 'id' && key !== 'createdAt') {
        const dbField = key.replace(/([A-Z])/g, '_$1').toLowerCase();
        if (key === 'scheduledAt' || key === 'postedAt') {
          updateData[dbField] = value ? new Date(value).toISOString() : null;
        } else {
          updateData[dbField] = value;
        }
      }
    }
    
    if (Object.keys(updateData).length === 0) {
      return this.findById(id);
    }
    
    const { data, error } = await supabase
      .from('social_posts')
      .update(updateData)
      .eq('id', id)
      .select()
      .single();
    
    if (error || !data) {
      return null;
    }
    
    return this.mapRowToSocialPost(data);
  }
  
  static async delete(id: string): Promise<boolean> {
    const { error } = await supabase
      .from('social_posts')
      .delete()
      .eq('id', id);
    
    return !error;
  }
  
  private static mapRowToSocialPost(row: any): SocialPost {
    return {
      id: row.id,
      episodeId: row.episode_id,
      platform: row.platform as SocialPlatform,
      postId: row.post_id,
      content: row.content,
      imageUrl: row.image_url,
      status: row.status as PostStatus,
      error: row.error,
      scheduledAt: row.scheduled_at ? new Date(row.scheduled_at) : undefined,
      postedAt: row.posted_at ? new Date(row.posted_at) : undefined,
      createdAt: new Date(row.created_at),
    };
  }
}