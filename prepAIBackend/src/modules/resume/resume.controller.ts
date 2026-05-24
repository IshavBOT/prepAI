import { Response, NextFunction } from 'express';
import { AuthenticatedRequest } from '../../middleware/auth.middleware';
import * as resumeService from './resume.service';
import { CreateResumeInput, UpdateResumeInput } from './resume.types';

export const createResumeHandler = async (
  req: AuthenticatedRequest<unknown, unknown, CreateResumeInput>,
  res: Response,
  next: NextFunction
) => {
  try {
    const userId = req.userId!;
    const resume = await resumeService.createResume(userId, req.body);
    res.status(201).json(resume);
  } catch (err) {
    next(err);
  }
};

export const listResumesHandler = async (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
) => {
  try {
    const userId = req.userId!;
    const resumes = await resumeService.listResumes(userId);
    res.json(resumes);
  } catch (err) {
    next(err);
  }
};

export const updateResumeHandler = async (
  req: AuthenticatedRequest<{ id: string }, unknown, UpdateResumeInput>,
  res: Response,
  next: NextFunction
) => {
  try {
    const userId = req.userId!;
    const resumeId = req.params.id;
    const updated = await resumeService.updateResume(userId, resumeId, req.body);
    res.json(updated);
  } catch (err) {
    next(err);
  }
};

export const deleteResumeHandler = async (
  req: AuthenticatedRequest<{ id: string }>,
  res: Response,
  next: NextFunction
) => {
  try {
    const userId = req.userId!;
    const resumeId = req.params.id;
    await resumeService.deleteResume(userId, resumeId);
    res.status(204).send();
  } catch (err) {
    next(err);
  }
};

export const uploadResumeHandler = async (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
) => {
  try {
    const userId = req.userId!;
    const file = req.file;
    if (!file || !file.buffer) {
      return res.status(400).json({
        message: 'No PDF file provided. Use multipart/form-data with field "resume".'
      });
    }
    const resume = await resumeService.uploadAndParseResume(
      userId,
      file.buffer,
      file.originalname || 'resume.pdf'
    );
    res.status(201).json({
      message: 'Resume uploaded successfully',
      resumeId: resume.id
    });
  } catch (err) {
    next(err);
  }
};

