import { Router } from 'express';
import { uploadPdf } from '../../config/multer';
import { requireAuth } from '../../middleware/auth.middleware';
import {
  createResumeHandler,
  deleteResumeHandler,
  listResumesHandler,
  updateResumeHandler,
  uploadResumeHandler
} from './resume.controller';

const router = Router();

router.use(requireAuth);

router.get('/', listResumesHandler);
router.post('/', createResumeHandler);
router.post('/upload', uploadPdf, uploadResumeHandler);
router.patch('/:id', updateResumeHandler);
router.delete('/:id', deleteResumeHandler);

export const resumeRouter = router;

