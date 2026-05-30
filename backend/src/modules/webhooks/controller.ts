import { Response } from 'express';
import WebhookService from './service';
import { asyncHandler } from '@utils/asyncHandler';
import { sendSuccess, sendCreated } from '@utils/response';
import { AuthRequest } from '@middleware/auth';

export const getWebhooks = asyncHandler(async (_req: AuthRequest, res: Response) => {
  const webhooks = await WebhookService.list();
  sendSuccess(res, webhooks);
});

export const getWebhookById = asyncHandler(async (req: AuthRequest, res: Response) => {
  const webhook = await WebhookService.getById(req.params.id);
  sendSuccess(res, webhook);
});

export const createWebhook = asyncHandler(async (req: AuthRequest, res: Response) => {
  const webhook = await WebhookService.create(req.body, req.user!.id);
  sendCreated(res, webhook, 'Webhook created successfully');
});

export const updateWebhook = asyncHandler(async (req: AuthRequest, res: Response) => {
  const webhook = await WebhookService.update(req.params.id, req.body, req.user!.id);
  sendSuccess(res, webhook, 'Webhook updated successfully');
});

export const deleteWebhook = asyncHandler(async (req: AuthRequest, res: Response) => {
  await WebhookService.delete(req.params.id, req.user!.id);
  sendSuccess(res, null, 'Webhook deleted successfully');
});
