import axios, { AxiosInstance } from 'axios';
import { config } from '../config';

export interface EpisodeData {
  title: string;
  description?: string;
  audioUrl: string;
  duration?: number;
  fileSize: number;
  mimeType: string;
  originalFilename: string;
  podcastId?: string;
}

export class ApiClient {
  private client: AxiosInstance;

  constructor() {
    this.client = axios.create({
      baseURL: config.api.baseUrl,
      timeout: 30000,
      headers: {
        'Content-Type': 'application/json',
        'x-webhook-secret': config.api.webhookSecret
      }
    });

    // Add request interceptor for logging
    this.client.interceptors.request.use(
      (config) => {
        console.log(`🌐 API Request: ${config.method?.toUpperCase()} ${config.url}`);
        return config;
      },
      (error) => {
        console.error('API Request Error:', error);
        return Promise.reject(error);
      }
    );

    // Add response interceptor for logging
    this.client.interceptors.response.use(
      (response) => {
        console.log(`✅ API Response: ${response.status} ${response.config.url}`);
        return response;
      },
      (error) => {
        const status = error.response?.status || 'unknown';
        const url = error.config?.url || 'unknown';
        console.error(`❌ API Error: ${status} ${url}`, error.response?.data || error.message);
        return Promise.reject(error);
      }
    );
  }

  async createEpisode(episodeData: EpisodeData): Promise<any> {
    try {
      const response = await this.client.post('/api/webhook/episode-created', episodeData);
      return response.data;
    } catch (error) {
      console.error('Failed to create episode via API:', error);
      throw error;
    }
  }

  async getEpisodes(limit = 10): Promise<any> {
    try {
      const response = await this.client.get(`/api/episodes?limit=${limit}`);
      return response.data;
    } catch (error) {
      console.error('Failed to get episodes:', error);
      throw error;
    }
  }

  async getEpisode(id: string): Promise<any> {
    try {
      const response = await this.client.get(`/api/episodes/${id}`);
      return response.data;
    } catch (error) {
      console.error(`Failed to get episode ${id}:`, error);
      throw error;
    }
  }

  async testConnection(): Promise<boolean> {
    try {
      const response = await this.client.get('/api/episodes?limit=1');
      console.log('✅ API connection test successful');
      return true;
    } catch (error) {
      console.error('❌ API connection test failed:', error);
      return false;
    }
  }

  async retryRequest<T>(operation: () => Promise<T>, maxRetries = 3): Promise<T> {
    let lastError: Error;
    
    for (let attempt = 1; attempt <= maxRetries; attempt++) {
      try {
        return await operation();
      } catch (error) {
        lastError = error as Error;
        console.warn(`Attempt ${attempt}/${maxRetries} failed:`, error);
        
        if (attempt < maxRetries) {
          const delay = config.daemon.retryDelay * attempt;
          console.log(`Retrying in ${delay}ms...`);
          await new Promise(resolve => setTimeout(resolve, delay));
        }
      }
    }
    
    throw lastError!;
  }
}