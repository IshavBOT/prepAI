import { Router } from 'express';
import { requireAuth } from '../../middleware/auth.middleware';
import { getOverviewHandler } from './analytics.controller';

const router = Router();

router.use(requireAuth);
router.get('/overview', getOverviewHandler);

export const analyticsRouter = router;
