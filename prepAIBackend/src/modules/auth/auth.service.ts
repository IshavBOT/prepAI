import { prisma } from '../../config/prisma';
import { comparePassword, hashPassword } from '../../utils/hash';
import { signAccessToken } from '../../utils/jwt';
import { LoginInput, RegisterInput, AuthResponse, AuthUser } from './auth.types';

const toAuthUser = (user: { id: string; email: string; createdAt: Date }): AuthUser => ({
  id: user.id,
  email: user.email,
  createdAt: user.createdAt
});

export const register = async (input: RegisterInput): Promise<AuthResponse> => {
  const existing = await prisma.user.findUnique({
    where: { email: input.email }
  });

  if (existing) {
    throw { status: 409, message: 'Email already in use' };
  }

  const passwordHash = await hashPassword(input.password);

  const user = await prisma.user.create({
    data: {
      email: input.email,
      passwordHash,
      name: input.name ?? input.email.split('@')[0]
    }
  });

  const token = signAccessToken(user.id);
  return {
    user: toAuthUser(user),
    token
  };
};

export const login = async (input: LoginInput): Promise<AuthResponse> => {
  const user = await prisma.user.findUnique({
    where: { email: input.email }
  });

  if (!user) {
    throw { status: 401, message: 'Invalid credentials' };
  }

  const valid = await comparePassword(input.password, user.passwordHash);
  if (!valid) {
    throw { status: 401, message: 'Invalid credentials' };
  }

  const token = signAccessToken(user.id);
  return {
    user: toAuthUser(user),
    token
  };
};

