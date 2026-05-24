import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';

import { env } from './config/env';
import { errorMiddleware } from './middleware/error.middleware';
import { authRouter } from './modules/auth/auth.routes';
import { jobRouter } from './modules/job/job.routes';
import { resumeRouter } from './modules/resume/resume.routes';
import { roadmapRouter } from './modules/roadmap/roadmap.routes';
import { interviewRouter } from './modules/interview/interview.routes';
import { analyticsRouter } from './modules/analytics/analytics.routes';

const app = express();

app.use(helmet());
app.use(
  cors({
    origin: '*'
  })
);
app.use(express.json());
app.use(morgan(env.nodeEnv === 'production' ? 'combined' : 'dev'));

app.get('/health', (_req, res) => {
  res.json({ status: 'ok' });
});


app.use('/api/auth', authRouter);
app.use('/api/job', jobRouter);
app.use('/api/resumes', resumeRouter);
app.use('/api/roadmap', roadmapRouter);
app.use('/api/interview', interviewRouter);
app.use('/api/analytics', analyticsRouter);

app.use(errorMiddleware);

export { app };

