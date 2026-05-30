import { z } from 'zod';

const SPRINT_STATUSES = ['planning', 'active', 'completed', 'cancelled'] as const;

export const createSprintSchema = z.object({
  name: z
    .string()
    .min(2, 'Sprint name must be at least 2 characters')
    .max(200, 'Sprint name cannot exceed 200 characters')
    .trim(),
  goal: z.string().max(2000).optional().nullable(),
  project: z.string().min(1, 'Project is required'),
  startDate: z.string().datetime({ message: 'Start date must be a valid ISO datetime' }),
  endDate: z.string().datetime({ message: 'End date must be a valid ISO datetime' }),
});

export const updateSprintSchema = z.object({
  name: z
    .string()
    .min(2, 'Sprint name must be at least 2 characters')
    .max(200, 'Sprint name cannot exceed 200 characters')
    .trim()
    .optional(),
  goal: z.string().max(2000).optional().nullable(),
  status: z.enum(SPRINT_STATUSES).optional(),
  startDate: z.string().datetime({ message: 'Start date must be a valid ISO datetime' }).optional(),
  endDate: z.string().datetime({ message: 'End date must be a valid ISO datetime' }).optional(),
});

export const sprintQuerySchema = z.object({
  page: z.string().optional().default('1'),
  limit: z.string().optional().default('20'),
  sort: z.string().optional().default('createdAt'),
  order: z.enum(['asc', 'desc']).optional().default('desc'),
  status: z.enum(SPRINT_STATUSES).optional(),
  project: z.string().optional(),
});
