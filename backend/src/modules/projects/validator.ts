import { z } from 'zod';

export const createProjectSchema = z.object({
  name: z
    .string()
    .min(3, 'Project name must be at least 3 characters')
    .max(200, 'Project name cannot exceed 200 characters')
    .trim(),
  description: z.string().max(5000).optional().nullable(),
  startDate: z.string().datetime().optional().nullable(),
  endDate: z.string().datetime().optional().nullable(),
});

export const updateProjectSchema = z.object({
  name: z
    .string()
    .min(3, 'Project name must be at least 3 characters')
    .max(200, 'Project name cannot exceed 200 characters')
    .trim()
    .optional(),
  description: z.string().max(5000).optional().nullable(),
  status: z.enum(['planning', 'active', 'on_hold', 'completed', 'archived']).optional(),
  startDate: z.string().datetime().optional().nullable(),
  endDate: z.string().datetime().optional().nullable(),
});

export const addMemberSchema = z.object({
  userId: z.string().min(1, 'User ID is required'),
  role: z.enum(['owner', 'manager', 'member', 'viewer']).optional().default('member'),
});

export const milestoneSchema = z.object({
  title: z
    .string()
    .min(1, 'Milestone title is required')
    .max(200, 'Milestone title cannot exceed 200 characters')
    .trim(),
  description: z.string().max(2000).optional().nullable(),
  dueDate: z.string().datetime().optional().nullable(),
});

export const projectQuerySchema = z.object({
  page: z.string().optional().default('1'),
  limit: z.string().optional().default('20'),
  sort: z.string().optional().default('createdAt'),
  order: z.enum(['asc', 'desc']).optional().default('desc'),
  status: z.enum(['planning', 'active', 'on_hold', 'completed', 'archived']).optional(),
  search: z.string().optional(),
});
