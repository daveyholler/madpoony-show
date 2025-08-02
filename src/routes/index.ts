import { Router } from 'express';
import episodeRoutes from './episodes';
import podcastRoutes from './podcasts';
import uploadRoutes from './upload';
import socialRoutes from './social';

const router = Router();

router.use('/episodes', episodeRoutes);
router.use('/podcasts', podcastRoutes);
router.use('/upload', uploadRoutes);
router.use('/social', socialRoutes);

export default router;