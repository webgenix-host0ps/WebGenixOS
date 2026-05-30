import { Router } from 'express';
import { authenticate, authorize } from '@middleware/auth';
import { validate } from '@middleware/validate';
import {
  getNotifications,
  markAsRead,
  markAllAsRead,
  deleteNotification,
  getUnreadCount,
  getAuditLogs,
} from './controller';
import { notificationQuerySchema, auditLogQuerySchema } from './validator';

const router = Router();

router.get('/', authenticate, validate(notificationQuerySchema, 'query'), getNotifications);
router.get('/unread-count', authenticate, getUnreadCount);
router.get('/audit-logs', authenticate, authorize('director'), validate(auditLogQuerySchema, 'query'), getAuditLogs);
router.patch('/:id/read', authenticate, markAsRead);
router.post('/mark-all-read', authenticate, markAllAsRead);
router.delete('/:id', authenticate, deleteNotification);

export default router;
