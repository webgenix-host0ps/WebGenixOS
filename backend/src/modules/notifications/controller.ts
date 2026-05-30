import { Response } from 'express';
import NotificationService from './service';
import { asyncHandler } from '@utils/asyncHandler';
import { sendSuccess, sendPaginated } from '@utils/response';
import { parsePaginationParams } from '@utils/pagination';
import { AuthRequest } from '@middleware/auth';

export const getNotifications = asyncHandler(async (req: AuthRequest, res: Response) => {
  const { page, limit } = parsePaginationParams(req.query);
  const unreadOnly = req.query.unreadOnly === 'true';

  const result = await NotificationService.getUserNotifications(req.user!.id, page, limit, unreadOnly);
  sendSuccess(res, result);
});

export const markAsRead = asyncHandler(async (req: AuthRequest, res: Response) => {
  const notification = await NotificationService.markAsRead(req.params.id, req.user!.id);
  sendSuccess(res, notification, 'Notification marked as read');
});

export const markAllAsRead = asyncHandler(async (req: AuthRequest, res: Response) => {
  await NotificationService.markAllAsRead(req.user!.id);
  sendSuccess(res, null, 'All notifications marked as read');
});

export const deleteNotification = asyncHandler(async (req: AuthRequest, res: Response) => {
  await NotificationService.deleteNotification(req.params.id, req.user!.id);
  sendSuccess(res, null, 'Notification deleted');
});

export const getUnreadCount = asyncHandler(async (req: AuthRequest, res: Response) => {
  const result = await NotificationService.getUserNotifications(req.user!.id, 1, 1);
  sendSuccess(res, { unreadCount: result.unreadCount });
});

export const getAuditLogs = asyncHandler(async (req: AuthRequest, res: Response) => {
  const { page, limit } = parsePaginationParams(req.query);
  const filter: Record<string, unknown> = {};

  if (req.query.action) filter.action = req.query.action;
  if (req.query.resourceType) filter.resourceType = req.query.resourceType;
  if (req.query.userId) filter.user = req.query.userId;

  const result = await NotificationService.getAuditLogs(page, limit, filter);
  sendPaginated(res, result.logs, result.total, page, limit);
});
