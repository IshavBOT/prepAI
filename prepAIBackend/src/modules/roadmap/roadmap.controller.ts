import { Response, NextFunction } from 'express';
import { AuthenticatedRequest } from '../../middleware/auth.middleware';
import * as roadmapService from './roadmap.service';

export const generateRoadmapHandler = async (
  _req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
) => {
  try {
    const userId = _req.userId!;
    const roadmap = await roadmapService.generateRoadmap(userId);
    res.json(roadmap);
  } catch (err) {
    next(err);
  }
};

export const getLatest = async (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
) => {
  try {
    const userId = req.userId!;
    const roadmap = await roadmapService.getLatestRoadmap(userId);

    if (!roadmap) {
      return res.status(404).json({ message: 'No roadmap found' });
    }

    res.json(roadmap);
  } catch (err) {
    next(err);
  }
};
