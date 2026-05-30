import mongoose, { Schema, Document } from 'mongoose';

export interface IWebhookLog extends Document {
  webhookId: string;
  event: string;
  url: string;
  statusCode?: number;
  response?: string;
  error?: string;
  duration: number;
  createdAt: Date;
}

const webhookLogSchema = new Schema({
  webhookId: { type: Schema.Types.ObjectId, ref: 'Webhook', required: true },
  event: { type: String, required: true },
  url: { type: String, required: true },
  statusCode: Number,
  response: String,
  error: String,
  duration: Number,
  createdAt: { type: Date, default: Date.now },
});

export default mongoose.model<IWebhookLog>('WebhookLog', webhookLogSchema);
