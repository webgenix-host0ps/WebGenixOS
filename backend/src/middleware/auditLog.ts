import { Response, NextFunction } from 'express';
import { AuthRequest } from './auth';
import { AuditLog } from '@modules/notifications/schema';
import logger from '@utils/logger';

export function auditLog(action: string, resourceType: string) {
  return async (req: AuthRequest, _res: Response, next: NextFunction): Promise<void> => {
    try {
      if (req.user) {
        const logEntry = new (AuditLog as any)({
          user: req.user.id,
          action,
          resourceType,
          resourceId: req.params.id || req.body.id || 'unknown',
          metadata: {
            method: req.method,
            path: req.originalUrl,
            ip: req.ip,
            userAgent: req.headers['user-agent'],
          },
          timestamp: new Date(),
        });
        await (logEntry as any).save().catch((err: Error) => {
          logger.error('Failed to create audit log:', err);
        });
      }
    } catch (error) {
      logger.error('Audit log error:', error);
    }
    next();
  };
}
