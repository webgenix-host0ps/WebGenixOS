import { Request, Response, NextFunction } from 'express';
import { AppError, ValidationError } from '@utils/errors';
import logger from '@utils/logger';
import config from '@config/index';
import { sendError } from '@utils/response';

export function errorHandler(
  err: Error,
  _req: Request,
  res: Response,
  _next: NextFunction
): void {
  logger.error('Error:', {
    message: err.message,
    stack: err.stack,
    name: err.name,
  });

  if (err instanceof AppError) {
    sendError(
      res,
      err.statusCode,
      err.message,
      err instanceof ValidationError ? err.errors : undefined
    );
    return;
  }

  if (err.name === 'ValidationError') {
    sendError(res, 422, 'Validation failed');
    return;
  }

  if (err.name === 'CastError') {
    sendError(res, 400, 'Invalid ID format');
    return;
  }

  if (err.name === 'MongoServerError' && (err as unknown as Record<string, number>).code === 11000) {
    sendError(res, 409, 'Duplicate key error. Resource already exists.');
    return;
  }

  if (err.name === 'JsonWebTokenError' || err.name === 'TokenExpiredError') {
    sendError(res, 401, 'Invalid or expired token');
    return;
  }

  sendError(
    res,
    500,
    config.env === 'production' ? 'Internal server error' : err.message
  );
}


