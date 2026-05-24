import { Request, Response, NextFunction } from 'express';
import * as authService from './auth.service';
import { LoginInput, RegisterInput } from './auth.types';

export const registerHandler = async (
  req: Request<unknown, unknown, RegisterInput>,
  res: Response,
  next: NextFunction
) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      throw { status: 400, message: 'Email and password are required' };
    }

    const result = await authService.register(req.body);
    res.status(201).json(result);
  } catch (err) {
    next(err);
  }
};

export const loginHandler = async (
  req: Request<unknown, unknown, LoginInput>,
  res: Response,
  next: NextFunction
) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      throw { status: 400, message: 'Email and password are required' };
    }

    const result = await authService.login(req.body);
    res.status(200).json(result);
  } catch (err) {
    next(err);
  }
};

