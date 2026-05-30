import WebhookRepository from './repository';
import { CreateWebhookDto, UpdateWebhookDto, IWebhook, WebhookEvent } from './types';
import { NotFoundError } from '@utils/errors';
import logger from '@utils/logger';
import WebhookLog from './logSchema';

class WebhookService {
  private sanitize(webhook: Record<string, unknown>): IWebhook {
    return {
      _id: webhook._id as string,
      name: webhook.name as string,
      url: webhook.url as string,
      events: webhook.events as WebhookEvent[],
      secret: webhook.secret as string | undefined,
      project: webhook.project as string | undefined,
      isActive: webhook.isActive as boolean,
      lastTriggeredAt: webhook.lastTriggeredAt as Date | undefined,
      createdAt: webhook.createdAt as Date,
      updatedAt: webhook.updatedAt as Date,
      isDeleted: webhook.isDeleted as boolean,
    };
  }

  async create(data: CreateWebhookDto, userId: string): Promise<IWebhook> {
    const webhook = await WebhookRepository.create({ ...data, createdBy: userId });
    logger.info(`Webhook created: ${webhook.name}`);
    return this.sanitize(webhook.toObject());
  }

  async getById(id: string): Promise<IWebhook> {
    const webhook = await WebhookRepository.findById(id);
    if (!webhook) throw new NotFoundError('Webhook not found');
    return this.sanitize(webhook.toObject());
  }

  async list(): Promise<IWebhook[]> {
    const webhooks = await WebhookRepository.findAll();
    return webhooks.map((w) => this.sanitize(w.toObject()));
  }

  async update(id: string, data: UpdateWebhookDto, userId: string): Promise<IWebhook> {
    const webhook = await WebhookRepository.findById(id);
    if (!webhook) throw new NotFoundError('Webhook not found');
    const updated = await WebhookRepository.update(id, { ...data, updatedBy: userId });
    if (!updated) throw new NotFoundError('Webhook not found after update');
    logger.info(`Webhook updated: ${updated.name}`);
    return this.sanitize(updated.toObject());
  }

  async delete(id: string, userId: string): Promise<void> {
    const webhook = await WebhookRepository.findById(id);
    if (!webhook) throw new NotFoundError('Webhook not found');
    await WebhookRepository.softDelete(id, userId);
    logger.info(`Webhook deleted: ${webhook.name}`);
  }

  async trigger(event: WebhookEvent, payload: any, projectId?: string): Promise<void> {
    const webhooks = await WebhookRepository.findByEvent(event, projectId);
    if (webhooks.length === 0) return;

    const results = await Promise.allSettled(
      webhooks.map(async (webhook) => {
        const start = Date.now();
        try {
          const body = { event, payload, timestamp: new Date().toISOString() };
          const response = await fetch(webhook.url, {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              ...(webhook.secret ? { 'X-Webhook-Secret': webhook.secret } : {}),
            },
            body: JSON.stringify(body),
          });

          const responseText = await response.text();
          const duration = Date.now() - start;

          await WebhookLog.create({
            webhookId: webhook._id,
            event,
            url: webhook.url,
            statusCode: response.status,
            response: responseText.slice(0, 1000),
            duration,
          });

          await WebhookRepository.update(webhook._id.toString(), {
            lastTriggeredAt: new Date(),
          } as any);

          logger.info(`Webhook triggered: ${webhook.name} [${response.status}]`);
        } catch (error: any) {
          const duration = Date.now() - start;
          await WebhookLog.create({
            webhookId: webhook._id,
            event,
            url: webhook.url,
            error: error.message,
            duration,
          });
          logger.error(`Webhook failed: ${webhook.name} - ${error.message}`);
        }
      })
    );

    const failures = results.filter((r) => r.status === 'rejected');
    if (failures.length > 0) {
      logger.warn(`${failures.length} webhook(s) failed for event: ${event}`);
    }
  }
}

export default new WebhookService();
