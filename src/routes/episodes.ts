import { Router } from 'express';
import { EpisodeController } from '../controllers/episodeController';

const router = Router();

router.get('/', EpisodeController.getAllEpisodes);
router.get('/:id', EpisodeController.getEpisodeById);
router.post('/', EpisodeController.createEpisode);
router.put('/:id', EpisodeController.updateEpisode);
router.delete('/:id', EpisodeController.deleteEpisode);

export default router;