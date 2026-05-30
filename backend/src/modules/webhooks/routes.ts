import { Router } from 'express';
import { authenticate, authorize } from '@middleware/auth';
import { validate } from '@middleware/validate';
import {
  getWebhooks,
  getWebhookById,
  createWebhook,
  updateWebhook,
  deleteWebhook,
} from './controller';
import {
  createWebhookSchema,
  updateWebhookSchema,
} from './validator';

const router = Router();

router.get('/', authenticate, getWebhooks);
router.get('/:id', authenticate, getWebhookById);
router.post('/', authenticate, authorize('director', 'manager'), validate(createWebhookSchema), createWebhook);
router.put('/:id', authenticate, authorize('director', 'manager'), validate(updateWebhookSchema), updateWebhook);
router.delete('/:id', authenticate, authorize('director'), deleteWebhook);

export default router;
