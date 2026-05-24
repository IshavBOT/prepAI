import { Router } from 'express';
import { requireAuth } from '../../middleware/auth.middleware';
import { analyzeJobHandler } from './job.controller';

const router = Router();

router.use(requireAuth);

router.post('/analyze', analyzeJobHandler);

export const jobRouter = router;
