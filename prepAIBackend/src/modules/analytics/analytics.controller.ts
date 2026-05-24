import { Response, NextFunction } from 'express';
import { AuthenticatedRequest } from '../../middleware/auth.middleware';
import * as analyticsService from './analytics.service';

export const getOverviewHandler = async (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
) => {
  try {
    res.setHeader("Cache-Control", "no-store");
    
    const userId = req.userId!;
    const overview = await analyticsService.getOverview(userId);
    res.json(overview);
  } catch (err) {
    next(err);
  }
};
