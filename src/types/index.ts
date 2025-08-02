export interface Episode {
  id: string;
  title: string;
  description?: string;
  audioUrl: string;
  duration?: number;
  fileSize: number;
  mimeType: string;
  originalFilename: string;
  createdAt: Date;
  updatedAt: Date;
  published: boolean;
  podcastId: string;
}

export interface Podcast {
  id: string;
  title: string;
  description: string;
  author: string;
  email: string;
  coverImageUrl?: string;
  language: string;
  category: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface SocialPost {
  id: string;
  episodeId: string;
  platform: SocialPlatform;
  postId?: string;
  content: string;
  imageUrl?: string;
  status: PostStatus;
  error?: string;
  scheduledAt?: Date;
  postedAt?: Date;
  createdAt: Date;
}

export enum SocialPlatform {
  TWITTER = 'twitter',
  THREADS = 'threads',
  LINKEDIN = 'linkedin',
  BLUESKY = 'bluesky',
  INSTAGRAM = 'instagram'
}

export enum PostStatus {
  PENDING = 'pending',
  SCHEDULED = 'scheduled',
  POSTED = 'posted',
  FAILED = 'failed'
}

export interface FileWatchEvent {
  filePath: string;
  eventType: 'add' | 'change' | 'unlink';
  timestamp: Date;
}

export interface AudioMetadata {
  duration: number;
  bitrate?: number;
  sampleRate?: number;
  channels?: number;
  format: string;
}