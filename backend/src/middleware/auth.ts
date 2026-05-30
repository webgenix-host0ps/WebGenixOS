import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import config from '@config/index';
import { UnauthorizedError, ForbiddenError } from '@utils/errors';
import { asyncHandler } from '@utils/asyncHandler';
import UserRepository from '@modules/users/repository';
export interface JwtPayload {
  userId: string;
  sessionId: string;
  type: 'access';
}

export interface AuthRequest extends Request {
  user?: {
    id: string;
    email: string;
    role: string;
    sessionId: string;
    isActive: boolean;
  };
}

export const authenticate = asyncHandler(async (req: AuthRequest, _res, next) => {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    throw new UnauthorizedError('No token provided');
  }

  const token = authHeader.split(' ')[1];
  if (!token) {
    throw new UnauthorizedError('Invalid token format');
  }

  let decoded: JwtPayload;
  try {
    decoded = jwt.verify(token, config.jwt.accessToken.secret) as JwtPayload;
  } catch (error) {
    throw new UnauthorizedError('Invalid or expired token');
  }

  if (decoded.type !== 'access') {
    throw new UnauthorizedError('Invalid token type');
  }

  const user = await UserRepository.findById(decoded.userId);
  if (!user) {
    throw new UnauthorizedError('User not found');
  }

  if (!user.isActive) {
    throw new ForbiddenError('Account is deactivated');
  }

  if (user.isDeleted) {
    throw new UnauthorizedError('Account has been deleted');
  }

  req.user = {
    id: user._id.toString(),
    email: user.email,
    role: user.role,
    sessionId: decoded.sessionId,
    isActive: user.isActive,
  };

  next();
});

export function authorize(...allowedRoles: string[]) {
  return (req: AuthRequest, _res: Response, next: NextFunction): void => {
    if (!req.user) {
      throw new UnauthorizedError('Authentication required');
    }

    if (!allowedRoles.includes(req.user.role)) {
      throw new ForbiddenError('Insufficient permissions');
    }

    next();
  };
}

export function authorizeSelfOrRoles(allowedRoles: string[]) {
  return (req: AuthRequest, _res: Response, next: NextFunction): void => {
    if (!req.user) {
      throw new UnauthorizedError('Authentication required');
    }

    const targetUserId = req.params.userId || req.params.id;
    if (targetUserId && req.user.id === targetUserId) {
      next();
      return;
    }

    if (allowedRoles.includes(req.user.role)) {
      next();
      return;
    }

    throw new ForbiddenError('Insufficient permissions');
  };
}
