import { Router } from 'express';
import { requireAuth } from '../../middleware/auth.middleware';
import { generateRoadmapHandler, getLatest } from './roadmap.controller';

const router = Router();

router.use(requireAuth);
router.post('/generate', generateRoadmapHandler);
router.get('/latest', getLatest);

export const roadmapRouter = router;
