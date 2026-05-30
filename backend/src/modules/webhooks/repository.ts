import Webhook, { IWebhookDocument } from './schema';
import { CreateWebhookDto, UpdateWebhookDto } from './types';

class WebhookRepository {
  async create(data: CreateWebhookDto & { createdBy: string }): Promise<IWebhookDocument> {
    const webhook = new Webhook(data);
    return webhook.save();
  }

  async findById(id: string): Promise<IWebhookDocument | null> {
    return Webhook.findById(id).populate('project', 'name').exec();
  }

  async findAll(): Promise<IWebhookDocument[]> {
    return Webhook.find({ isDeleted: false })
      .populate('project', 'name')
      .sort({ createdAt: -1 })
      .exec();
  }

  async update(id: string, data: UpdateWebhookDto & { updatedBy?: string }): Promise<IWebhookDocument | null> {
    return Webhook.findByIdAndUpdate(id, { $set: data }, { new: true, runValidators: true })
      .populate('project', 'name')
      .exec();
  }

  async softDelete(id: string, deletedBy: string): Promise<IWebhookDocument | null> {
    return Webhook.findByIdAndUpdate(
      id,
      { $set: { isDeleted: true, deletedAt: new Date(), deletedBy } },
      { new: true }
    ).exec();
  }

  async findByEvent(event: string, projectId?: string): Promise<IWebhookDocument[]> {
    const query: Record<string, unknown> = {
      events: event,
      isActive: true,
      isDeleted: false,
    };
    if (projectId) query.project = projectId;
    return Webhook.find(query).exec();
  }
}

export default new WebhookRepository();
