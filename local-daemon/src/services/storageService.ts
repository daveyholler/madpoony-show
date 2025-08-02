import { createClient, SupabaseClient } from '@supabase/supabase-js';
import { config } from '../config';
import fs from 'fs/promises';
import path from 'path';
import { v4 as uuidv4 } from 'uuid';
import mimeTypes from 'mime-types';

export class StorageService {
  private supabase: SupabaseClient;
  private bucketName = 'episodes';

  constructor() {
    this.supabase = createClient(
      config.supabase.url,
      config.supabase.serviceRoleKey
    );
  }

  async uploadAudioFile(filePath: string, originalName: string): Promise<{
    publicUrl: string;
    fileName: string;
    fileSize: number;
    mimeType: string;
  }> {
    try {
      // Ensure bucket exists
      await this.ensureBucket();

      // Read file
      const fileBuffer = await fs.readFile(filePath);
      const stats = await fs.stat(filePath);
      
      // Generate unique filename
      const fileExtension = path.extname(originalName);
      const fileName = `${uuidv4()}${fileExtension}`;
      const mimeType = mimeTypes.lookup(fileExtension) || 'audio/mp4';

      // Upload to Supabase Storage
      const { data, error } = await this.supabase.storage
        .from(this.bucketName)
        .upload(fileName, fileBuffer, {
          contentType: mimeType,
          upsert: false
        });

      if (error) {
        throw new Error(`Upload failed: ${error.message}`);
      }

      // Get public URL
      const { data: { publicUrl } } = this.supabase.storage
        .from(this.bucketName)
        .getPublicUrl(fileName);

      console.log(`📤 Uploaded to Supabase Storage: ${fileName}`);

      return {
        publicUrl,
        fileName,
        fileSize: stats.size,
        mimeType
      };

    } catch (error) {
      console.error('Storage upload error:', error);
      throw error;
    }
  }

  private async ensureBucket(): Promise<void> {
    try {
      // Check if bucket exists
      const { data: buckets } = await this.supabase.storage.listBuckets();
      const bucketExists = buckets?.some(bucket => bucket.name === this.bucketName);

      if (!bucketExists) {
        // Create bucket if it doesn't exist
        const { error } = await this.supabase.storage.createBucket(this.bucketName, {
          public: true,
          allowedMimeTypes: [
            'audio/mpeg',
            'audio/mp4',
            'audio/wav',
            'audio/aac',
            'audio/ogg',
            'audio/flac'
          ],
          fileSizeLimit: config.files.maxFileSize
        });

        if (error) {
          console.warn('Bucket creation warning:', error.message);
          // Bucket might already exist, continue
        } else {
          console.log(`📦 Created Supabase bucket: ${this.bucketName}`);
        }
      }
    } catch (error) {
      console.error('Bucket check error:', error);
      // Continue anyway - bucket might exist
    }
  }

  async deleteFile(fileName: string): Promise<boolean> {
    try {
      const { error } = await this.supabase.storage
        .from(this.bucketName)
        .remove([fileName]);

      if (error) {
        console.error('File deletion error:', error);
        return false;
      }

      return true;
    } catch (error) {
      console.error('File deletion error:', error);
      return false;
    }
  }

  async getFileInfo(fileName: string): Promise<{ exists: boolean; size?: number; mimeType?: string }> {
    try {
      const { data, error } = await this.supabase.storage
        .from(this.bucketName)
        .list('', {
          search: fileName
        });

      if (error || !data || data.length === 0) {
        return { exists: false };
      }

      const file = data[0];
      return {
        exists: true,
        size: file.metadata?.size,
        mimeType: file.metadata?.mimetype
      };
    } catch (error) {
      console.error('File info error:', error);
      return { exists: false };
    }
  }
}