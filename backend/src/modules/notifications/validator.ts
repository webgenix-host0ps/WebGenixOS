import { z } from 'zod';

export const notificationQuerySchema = z.object({
  page: z.string().optional().default('1'),
  limit: z.string().optional().default('20'),
  unreadOnly: z.string().optional(),
});

export const auditLogQuerySchema = z.object({
  page: z.string().optional().default('1'),
  limit: z.string().optional().default('50'),
  action: z.string().optional(),
  resourceType: z.string().optional(),
  userId: z.string().optional(),
});
