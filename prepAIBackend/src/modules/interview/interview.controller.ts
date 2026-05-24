import { Response, NextFunction } from 'express';
import { AuthenticatedRequest } from '../../middleware/auth.middleware';
import * as interviewService from './interview.service';

export const startInterviewHandler = async (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
) => {
  try {
    const userId = req.userId!;
    const body = req.body as { type?: string };
    const result = await interviewService.startInterview(userId, {
      type: (body?.type ?? 'MIXED') as 'DSA' | 'SYSTEM_DESIGN' | 'MIXED'
    });
    res.json(result);
  } catch (error) {
    console.error('AI Evaluation Error:', error);
    next(error);
  }
};

export const submitAnswerHandler = async (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
) => {
  try {
    const userId = req.userId!;
    const interviewId = req.params.interviewId as string;
    const body = req.body as { questionId?: string; answer?: string };
    const questionId = typeof body?.questionId === 'string' ? body.questionId.trim() : '';
    const answer = typeof body?.answer === 'string' ? body.answer : '';

    if (!questionId) {
      return res.status(400).json({ message: 'questionId is required' });
    }

    const result = await interviewService.submitAnswer(userId, interviewId, {
      questionId,
      answer
    });
    res.json(result);
  } catch (err) {
    next(err);
  }
};
