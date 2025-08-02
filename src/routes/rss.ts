import { Router } from 'express';
import { RSSController } from '../controllers/rssController';

const router = Router();

router.get('/', RSSController.getRSSFeed);
router.get('/all', RSSController.getAllRSSFeeds);

export default router;