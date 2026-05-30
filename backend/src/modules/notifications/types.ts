export type NotificationType =
  | 'task_assigned'
  | 'task_claimed'
  | 'task_updated'
  | 'task_completed'
  | 'comment_added'
  | 'mention'
  | 'report_submitted'
  | 'report_approved'
  | 'report_rejected'
  | 'member_added'
  | 'project_updated';

export interface INotification {
  _id: string;
  recipient: string;
  type: NotificationType;
  title: string;
  message: string;
  isRead: boolean;
  readAt?: Date;
  resourceType: string;
  resourceId?: string;
  actor?: string;
  createdAt: Date;
}

export interface IAuditLog {
  _id: string;
  user: string;
  action: string;
  resourceType: string;
  resourceId: string;
  metadata: Record<string, unknown>;
  timestamp: Date;
  ip?: string;
  userAgent?: string;
  createdAt: Date;
}
