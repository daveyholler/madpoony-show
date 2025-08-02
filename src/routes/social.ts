import { Router } from 'express';
import { SocialController } from '../controllers/socialController';

const router = Router();

// Get available platforms and their status
router.get('/platforms', SocialController.getAvailablePlatforms);

// Post to all configured platforms
router.post('/post', SocialController.postToAllPlatforms);

// Post to specific platform
router.post('/post/:platform', SocialController.postToPlatform);

// Get social posts
router.get('/posts', SocialController.getSocialPosts);

// Delete a social post
router.delete('/posts/:id', SocialController.deleteSocialPost);

// Retry failed posts for an episode
router.post('/retry/:episodeId', SocialController.retryFailedPosts);

// Generate post preview
router.post('/preview', SocialController.generatePreview);

export default router;