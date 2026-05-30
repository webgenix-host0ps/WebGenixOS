import { Notification, AuditLog, INotificationDocument } from './schema';
import { NotificationType } from './types';

class NotificationRepository {
  async create(data: {
    recipient: string;
    type: NotificationType;
    title: string;
    message: string;
    resourceType: string;
    resourceId?: string;
    actor?: string;
  }): Promise<INotificationDocument> {
    const notification = new Notification(data);
    return notification.save();
  }

  async findById(id: string): Promise<INotificationDocument | null> {
    return Notification.findById(id).populate('actor', 'firstName lastName avatar').exec();
  }

  async getUserNotifications(
    userId: string,
    skip: number = 0,
    limit: number = 20,
    unreadOnly: boolean = false
  ): Promise<{ notifications: INotificationDocument[]; total: number; unreadCount: number }> {
    const filter: Record<string, unknown> = { recipient: userId };
    if (unreadOnly) filter.isRead = false;

    const [notifications, total, unreadCount] = await Promise.all([
      Notification.find(filter)
        .populate('actor', 'firstName lastName avatar')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .exec(),
      Notification.countDocuments(filter).exec(),
      Notification.countDocuments({ recipient: userId, isRead: false }).exec(),
    ]);

    return { notifications, total, unreadCount };
  }

  async markAsRead(id: string, userId: string): Promise<INotificationDocument | null> {
    return Notification.findOneAndUpdate(
      { _id: id, recipient: userId },
      { $set: { isRead: true, readAt: new Date() } },
      { new: true }
    ).exec();
  }

  async markAllAsRead(userId: string): Promise<void> {
    await Notification.updateMany(
      { recipient: userId, isRead: false },
      { $set: { isRead: true, readAt: new Date() } }
    ).exec();
  }

  async deleteNotification(id: string, userId: string): Promise<INotificationDocument | null> {
    return Notification.findOneAndDelete({ _id: id, recipient: userId }).exec();
  }

  async getAuditLogs(
    skip: number = 0,
    limit: number = 50,
    filter: Record<string, unknown> = {}
  ): Promise<{ logs: typeof AuditLog.prototype[]; total: number }> {
    const [logs, total] = await Promise.all([
      AuditLog.find(filter)
        .populate('user', 'firstName lastName email')
        .sort({ timestamp: -1 })
        .skip(skip)
        .limit(limit)
        .exec(),
      AuditLog.countDocuments(filter).exec(),
    ]);
    return { logs, total };
  }
}

export default new NotificationRepository();
