import { Router } from 'express';
import { PodcastController } from '../controllers/podcastController';

const router = Router();

router.get('/', PodcastController.getAllPodcasts);
router.get('/:id', PodcastController.getPodcastById);
router.post('/', PodcastController.createPodcast);
router.put('/:id', PodcastController.updatePodcast);
router.delete('/:id', PodcastController.deletePodcast);

export default router;