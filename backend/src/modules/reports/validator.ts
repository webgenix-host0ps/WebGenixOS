import { z } from 'zod';

export const createReportSchema = z.object({
  type: z.enum(['daily', 'weekly', 'monthly']),
  workCompleted: z
    .string()
    .min(3, 'Please describe the work completed (min 3 characters)')
    .max(5000, 'Work completed cannot exceed 5000 characters')
    .trim(),
  completedTaskIds: z.array(z.string()).optional().default([]),
  blockers: z.string().max(2000).optional().nullable(),
  tomorrowPlan: z.string().max(5000).optional().nullable(),
  achievements: z.string().max(5000).optional().nullable(),
  challenges: z.string().max(5000).optional().nullable(),
  nextMonthGoals: z.string().max(5000).optional().nullable(),
  periodStart: z.string().datetime('Invalid start date'),
  periodEnd: z.string().datetime('Invalid end date'),
});

export const updateReportSchema = z.object({
  workCompleted: z
    .string()
    .min(10, 'Please provide at least 10 characters describing work completed')
    .max(5000)
    .trim()
    .optional(),
  completedTaskIds: z.array(z.string()).optional(),
  blockers: z.string().max(2000).optional().nullable(),
  tomorrowPlan: z.string().max(5000).optional().nullable(),
  achievements: z.string().max(5000).optional().nullable(),
  challenges: z.string().max(5000).optional().nullable(),
  nextMonthGoals: z.string().max(5000).optional().nullable(),
});

export const approveReportSchema = z.object({
  reason: z.string().optional(),
});

export const rejectReportSchema = z.object({
  reason: z.string().min(1, 'Rejection reason is required').max(2000).trim(),
});

export const reportQuerySchema = z.object({
  page: z.string().optional().default('1'),
  limit: z.string().optional().default('20'),
  sort: z.string().optional().default('createdAt'),
  order: z.enum(['asc', 'desc']).optional().default('desc'),
  type: z.enum(['daily', 'weekly', 'monthly']).optional(),
  status: z.enum(['draft', 'submitted', 'approved', 'rejected']).optional(),
  userId: z.string().optional(),
});
