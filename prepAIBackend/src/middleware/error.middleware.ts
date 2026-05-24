import { NextFunction, Request, Response } from 'express';
import { MulterError } from 'multer';

// Simple centralized error handler without overengineering
export const errorMiddleware = (
  err: unknown,
  _req: Request,
  res: Response,
  _next: NextFunction
) => {
  let status =
    typeof err === 'object' && err !== null && 'status' in err
      ? (err.status as number)
      : 500;

  let message =
    typeof err === 'object' && err !== null && 'message' in err
      ? (err.message as string)
      : 'Internal server error';

  // Multer/file validation errors -> 400
  if (err instanceof MulterError || (err instanceof Error && /pdf|file|multer/i.test(err.message))) {
    status = 400;
  }

  if (process.env.NODE_ENV !== 'production') {
    // eslint-disable-next-line no-console
    console.error(err);
  }

  res.status(status || 500).json({ message });
};

