import mongoose, { Schema, Document } from 'mongoose';
import { NotificationType } from './types';

export interface INotificationDocument extends Document {
  recipient: Schema.Types.ObjectId;
  type: NotificationType;
  title: string;
  message: string;
  isRead: boolean;
  readAt?: Date;
  resourceType: string;
  resourceId?: string;
  actor?: Schema.Types.ObjectId;
  createdAt: Date;
}

export interface IAuditLogDocument extends Document {
  user: Schema.Types.ObjectId;
  action: string;
  resourceType: string;
  resourceId: string;
  metadata: Record<string, unknown>;
  timestamp: Date;
  ip?: string;
  userAgent?: string;
  createdAt: Date;
}

const notificationSchema = new Schema<INotificationDocument>(
  {
    recipient: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Recipient is required'],
      index: true,
    },
    type: {
      type: String,
      enum: [
        'task_assigned', 'task_claimed', 'task_updated', 'task_completed',
        'comment_added', 'mention', 'report_submitted', 'report_approved',
        'report_rejected', 'member_added', 'project_updated',
      ] as NotificationType[],
      required: [true, 'Notification type is required'],
    },
    title: {
      type: String,
      required: [true, 'Title is required'],
    },
    message: {
      type: String,
      required: [true, 'Message is required'],
    },
    isRead: {
      type: Boolean,
      default: false,
      index: true,
    },
    readAt: {
      type: Date,
      default: null,
    },
    resourceType: {
      type: String,
      required: [true, 'Resource type is required'],
    },
    resourceId: {
      type: String,
      default: null,
    },
    actor: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
  },
  {
    timestamps: true,
    toJSON: {
      transform: function (_doc: unknown, ret: Record<string, unknown>) {
        delete ret.__v;
        return ret;
      },
    },
  }
);

notificationSchema.index({ recipient: 1, isRead: 1, createdAt: -1 });

const auditLogSchema = new Schema<IAuditLogDocument>(
  {
    user: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    action: {
      type: String,
      required: true,
      index: true,
    },
    resourceType: {
      type: String,
      required: true,
      index: true,
    },
    resourceId: {
      type: String,
      required: true,
      index: true,
    },
    metadata: {
      type: Schema.Types.Mixed,
      default: {},
    },
    timestamp: {
      type: Date,
      default: Date.now,
    },
    ip: { type: String, default: null },
    userAgent: { type: String, default: null },
  },
  {
    timestamps: true,
    toJSON: {
      transform: function (_doc: unknown, ret: Record<string, unknown>) {
        delete ret.__v;
        return ret;
      },
    },
  }
);

auditLogSchema.index({ user: 1, timestamp: -1 });
auditLogSchema.index({ resourceType: 1, resourceId: 1 });
auditLogSchema.index({ action: 1, timestamp: -1 });

const Notification = mongoose.model<INotificationDocument>('Notification', notificationSchema);
const AuditLog = mongoose.model<IAuditLogDocument>('AuditLog', auditLogSchema);

export { Notification, AuditLog };
