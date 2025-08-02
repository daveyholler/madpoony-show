import fs from 'fs/promises';
import path from 'path';
import { v4 as uuidv4 } from 'uuid';
import mimeTypes from 'mime-types';
import { config } from '../utils/config';
import { AudioMetadata } from '../types';

export class FileService {
  private static uploadDir = config.files.uploadDir;
  
  static async ensureUploadDirectory(): Promise<void> {
    try {
      await fs.access(this.uploadDir);
    } catch {
      await fs.mkdir(this.uploadDir, { recursive: true });
      console.log(`📁 Created upload directory: ${this.uploadDir}`);
    }
  }
  
  static async saveFile(filePath: string, originalName: string): Promise<{
    savedPath: string;
    publicUrl: string;
    fileName: string;
    fileSize: number;
    mimeType: string;
  }> {
    await this.ensureUploadDirectory();
    
    const fileExtension = path.extname(originalName);
    const fileName = `${uuidv4()}${fileExtension}`;
    const savedPath = path.join(this.uploadDir, fileName);
    
    await fs.copyFile(filePath, savedPath);
    
    const stats = await fs.stat(savedPath);
    const mimeType = mimeTypes.lookup(fileExtension) || 'application/octet-stream';
    
    return {
      savedPath,
      publicUrl: `/uploads/${fileName}`,
      fileName,
      fileSize: stats.size,
      mimeType
    };
  }
  
  static async deleteFile(filePath: string): Promise<void> {
    try {
      await fs.unlink(filePath);
    } catch (error) {
      console.error('Error deleting file:', error);
    }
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
  
  static isAudioFile(filePath: string): boolean {
    const audioExtensions = ['.mp3', '.wav', '.m4a', '.aac', '.ogg', '.flac', '.wma'];
    const extension = path.extname(filePath).toLowerCase();
    return audioExtensions.includes(extension);
  }
  
  static generateFileName(originalName: string): string {
    const extension = path.extname(originalName);
    return `${uuidv4()}${extension}`;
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