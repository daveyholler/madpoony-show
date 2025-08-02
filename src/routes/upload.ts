import { Router } from 'express';
import { UploadController } from '../controllers/uploadController';
import { uploadSingle } from '../middleware/upload';

const router = Router();

router.post('/episode', uploadSingle, UploadController.uploadEpisode);
router.get('/:filename', UploadController.getUploadedFile);

export default router;