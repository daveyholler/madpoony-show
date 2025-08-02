import { Request, Response } from 'express';
import { EpisodeModel } from '../models/episode';
import { PodcastModel } from '../models/podcast';
import { FileService } from '../services/fileService';
import { config } from '../utils/config';
import path from 'path';

export class UploadController {
  static async uploadEpisode(req: Request, res: Response): Promise<void> {
    try {
      if (!req.file) {
        res.status(400).json({
          success: false,
          error: 'No audio file provided'
        });
        return;
      }
      
      const { title, description, podcastId } = req.body;
      const file = req.file;
      
      let podcast;
      if (podcastId) {
        podcast = await PodcastModel.findById(podcastId);
        if (!podcast) {
          res.status(400).json({
            success: false,
            error: 'Invalid podcast ID'
          });
          return;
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
      
      const audioMetadata = await FileService.extractAudioMetadata(file.path);
      
      const publicUrl = `/uploads/${file.filename}`;
      
      const episode = await EpisodeModel.create({
        title: title || path.parse(file.originalname).name,
        description: description || `Episode uploaded from ${file.originalname}`,
        audioUrl: publicUrl,
        duration: audioMetadata?.duration,
        fileSize: file.size,
        mimeType: file.mimetype,
        originalFilename: file.originalname,
        published: true,
        podcastId: podcast.id
      });
      
      res.status(201).json({
        success: true,
        data: {
          episode,
          podcast,
          metadata: audioMetadata
        }
      });
      
    } catch (error) {
      console.error('Error uploading episode:', error);
      res.status(500).json({
        success: false,
        error: 'Failed to upload episode'
      });
    }
  }
  
  static async getUploadedFile(req: Request, res: Response): Promise<void> {
    try {
      const { filename } = req.params;
      const filePath = path.join(config.files.uploadDir, filename);
      
      const fileInfo = await FileService.getFileInfo(filePath);
      
      if (!fileInfo.exists) {
        res.status(404).json({
          success: false,
          error: 'File not found'
        });
        return;
      }
      
      res.setHeader('Content-Type', fileInfo.mimeType || 'application/octet-stream');
      res.setHeader('Content-Length', fileInfo.size || 0);
      res.sendFile(path.resolve(filePath));
      
    } catch (error) {
      console.error('Error serving file:', error);
      res.status(500).json({
        success: false,
        error: 'Failed to serve file'
      });
    }
  }
}