import { Response, NextFunction } from 'express';
import { AuthenticatedRequest } from '../../middleware/auth.middleware';
import * as jobService from './job.service';
import { AnalyzeJobInput } from './job.types';

export const analyzeJobHandler = async (
  req: AuthenticatedRequest<unknown, unknown, AnalyzeJobInput>,
  res: Response,
  next: NextFunction
) => {
  try {
    const userId = req.userId!;
    const result = await jobService.analyzeJob(userId, req.body);
    res.json(result);
  } catch (err) {
    next(err);
  }
};
