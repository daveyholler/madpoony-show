import fs from 'fs/promises';
import path from 'path';
import mimeTypes from 'mime-types';

export interface AudioMetadata {
  duration: number;
  bitrate?: number;
  sampleRate?: number;
  channels?: number;
  format: string;
}

export class FileService {
  static isAudioFile(filePath: string): boolean {
    const audioExtensions = ['.mp3', '.wav', '.m4a', '.aac', '.ogg', '.flac', '.wma'];
    const extension = path.extname(filePath).toLowerCase();
    return audioExtensions.includes(extension);
  }
  
  static async getFileInfo(filePath: string): Promise<{
    exists: boolean;
    size?: number;
    mimeType?: string;
    createdAt?: Date;
  }> {
    try {
      const stats = await fs.stat(filePath);
      const mimeType = mimeTypes.lookup(path.extname(filePath)) || 'application/octet-stream';
      
      return {
        exists: true,
        size: stats.size,
        mimeType,
        createdAt: stats.birthtime
      };
    } catch {
      return { exists: false };
    }
  }
  
  static async extractAudioMetadata(filePath: string): Promise<AudioMetadata | null> {
    try {
      const ffprobe = require('ffprobe');
      const ffprobeStatic = require('ffprobe-static');
      
      const metadata = await ffprobe(filePath, { path: ffprobeStatic.path });
      
      if (!metadata.streams || metadata.streams.length === 0) {
        return null;
      }
      
      const audioStream = metadata.streams.find((stream: any) => stream.codec_type === 'audio');
      
      if (!audioStream) {
        return null;
      }
      
      return {
        duration: Math.round(parseFloat(audioStream.duration || '0')),
        bitrate: parseInt(audioStream.bit_rate || '0'),
        sampleRate: parseInt(audioStream.sample_rate || '0'),
        channels: parseInt(audioStream.channels || '0'),
        format: audioStream.codec_name || 'unknown'
      };
    } catch (error) {
      console.error('Error extracting audio metadata:', error);
      return null;
    }
  }
}