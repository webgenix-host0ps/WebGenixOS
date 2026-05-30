import mongoose, { Schema, Document } from 'mongoose';
import { addBaseSchemaFields, baseSchemaOptions } from '@database/baseSchema';
import { WebhookEvent } from './types';

export interface IWebhookDocument extends Document {
  name: string;
  url: string;
  events: WebhookEvent[];
  secret?: string;
  project?: Schema.Types.ObjectId;
  isActive: boolean;
  lastTriggeredAt?: Date;
  createdBy?: Schema.Types.ObjectId;
  updatedBy?: Schema.Types.ObjectId;
  isDeleted: boolean;
  deletedAt?: Date;
  deletedBy?: Schema.Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

const webhookSchema = new Schema<IWebhookDocument>(
  {
    name: {
      type: String,
      required: [true, 'Webhook name is required'],
      trim: true,
      maxlength: [100, 'Name cannot exceed 100 characters'],
    },
    url: {
      type: String,
      required: [true, 'Webhook URL is required'],
      trim: true,
    },
    events: [{
      type: String,
      enum: [
        'task.created', 'task.updated', 'task.deleted', 'task.status_changed',
        'project.created', 'project.updated',
        'comment.added',
        'sprint.started', 'sprint.completed',
        'report.submitted', 'report.approved',
      ],
      required: true,
    }],
    secret: { type: String },
    project: { type: Schema.Types.ObjectId, ref: 'Project', index: true, default: null },
    isActive: { type: Boolean, default: true, index: true },
    lastTriggeredAt: { type: Date, default: null },
  },
  baseSchemaOptions
);

addBaseSchemaFields(webhookSchema);

webhookSchema.index({ events: 1, isActive: 1, isDeleted: 1 });
webhookSchema.index({ project: 1, isActive: 1, isDeleted: 1 });

const Webhook = mongoose.model<IWebhookDocument>('Webhook', webhookSchema);
export default Webhook;
