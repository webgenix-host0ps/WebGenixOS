import NotificationRepository from './repository';
import { INotification, NotificationType } from './types';
import { emitToUser } from '@utils/socket';
import emailService from '@utils/email';
import logger from '@utils/logger';

const EMAIL_TYPES: NotificationType[] = [
  'task_assigned', 'mention', 'report_submitted', 'report_approved',
];

class NotificationService {
  private sanitizeNotification(n: Record<string, unknown>): INotification {
    return {
      _id: n._id as string,
      recipient: (n.recipient as string) || '',
      type: n.type as NotificationType,
      title: n.title as string,
      message: n.message as string,
      isRead: n.isRead as boolean,
      readAt: n.readAt as Date | undefined,
      resourceType: n.resourceType as string,
      resourceId: n.resourceId as string | undefined,
      actor: n.actor as string | undefined,
      createdAt: n.createdAt as Date,
    };
  }

  async createNotification(data: {
    recipient: string;
    type: NotificationType;
    title: string;
    message: string;
    resourceType: string;
    resourceId?: string;
    actor?: string;
  }): Promise<INotification> {
    const notification = await NotificationRepository.create(data);
    const sanitized = this.sanitizeNotification(notification.toObject());

    try {
      emitToUser(data.recipient, 'notification', sanitized);
    } catch (err) {
      logger.warn(`Failed to emit socket notification to ${data.recipient}`);
    }

    if (EMAIL_TYPES.includes(data.type)) {
      const user = await (await import('@modules/users/repository')).default.findById(data.recipient);
      if (user?.email) {
        emailService.sendNotification(user.email, data.title, data.message).catch(() => {});
      }
    }

    return sanitized;
  }

  async createBulkNotifications(
    recipients: string[],
    data: Omit<Parameters<typeof this.createNotification>[0], 'recipient'>
  ): Promise<void> {
    for (const recipient of recipients) {
      await this.createNotification({ ...data, recipient }).catch((err) =>
        logger.warn(`Failed to notify ${recipient}: ${err.message}`)
      );
    }
  }

  async getUserNotifications(
    userId: string,
    page: number = 1,
    limit: number = 20,
    unreadOnly: boolean = false
  ): Promise<{
    notifications: INotification[];
    total: number;
    unreadCount: number;
  }> {
    const skip = (page - 1) * limit;
    const result = await NotificationRepository.getUserNotifications(userId, skip, limit, unreadOnly);

    return {
      notifications: result.notifications.map((n) => this.sanitizeNotification(n.toObject())),
      total: result.total,
      unreadCount: result.unreadCount,
    };
  }

  async markAsRead(id: string, userId: string): Promise<INotification> {
    const notification = await NotificationRepository.markAsRead(id, userId);
    if (!notification) {
      throw new Error('Notification not found');
    }
    return this.sanitizeNotification(notification.toObject());
  }

  async markAllAsRead(userId: string): Promise<void> {
    await NotificationRepository.markAllAsRead(userId);
  }

  async deleteNotification(id: string, userId: string): Promise<void> {
    await NotificationRepository.deleteNotification(id, userId);
  }

  async getAuditLogs(
    page: number = 1,
    limit: number = 50,
    filter: Record<string, unknown> = {}
  ) {
    const skip = (page - 1) * limit;
    return NotificationRepository.getAuditLogs(skip, limit, filter);
  }
}

export default new NotificationService();
