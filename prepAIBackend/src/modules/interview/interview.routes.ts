import { Router } from 'express';
import { requireAuth } from '../../middleware/auth.middleware';
import { startInterviewHandler, submitAnswerHandler } from './interview.controller';

const router = Router();

router.use(requireAuth);
router.post('/start', startInterviewHandler);
router.post('/:interviewId/answer', submitAnswerHandler);

export const interviewRouter = router;
