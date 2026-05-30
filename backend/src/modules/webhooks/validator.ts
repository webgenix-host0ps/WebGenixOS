import { z } from 'zod';

const WEBHOOK_EVENTS = [
  'task.created', 'task.updated', 'task.deleted', 'task.status_changed',
  'project.created', 'project.updated',
  'comment.added',
  'sprint.started', 'sprint.completed',
  'report.submitted', 'report.approved',
] as const;

export const createWebhookSchema = z.object({
  name: z
    .string()
    .min(2, 'Name must be at least 2 characters')
    .max(100, 'Name cannot exceed 100 characters')
    .trim(),
  url: z
    .string()
    .url('Must be a valid URL')
    .trim(),
  events: z
    .array(z.enum(WEBHOOK_EVENTS))
    .min(1, 'At least one event is required'),
  project: z.string().optional(),
});

export const updateWebhookSchema = z.object({
  name: z
    .string()
    .min(2, 'Name must be at least 2 characters')
    .max(100, 'Name cannot exceed 100 characters')
    .trim()
    .optional(),
  url: z
    .string()
    .url('Must be a valid URL')
    .trim()
    .optional(),
  events: z
    .array(z.enum(WEBHOOK_EVENTS))
    .min(1, 'At least one event is required')
    .optional(),
  isActive: z.boolean().optional(),
});
