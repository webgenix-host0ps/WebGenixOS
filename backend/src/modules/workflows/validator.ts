import { z } from 'zod';

export const createWorkflowSchema = z.object({
  name: z
    .string()
    .min(2, 'Workflow name must be at least 2 characters')
    .max(200, 'Workflow name cannot exceed 200 characters')
    .trim(),
  description: z.string().max(2000).optional().nullable(),
  project: z.string().optional().nullable(),
  transitions: z
    .array(
      z.object({
        from: z.string().min(1, 'Transition from is required'),
        to: z.string().min(1, 'Transition to is required'),
        name: z.string().min(1, 'Transition name is required'),
        requiredRole: z.array(z.string()).optional().default([]),
      })
    )
    .optional()
    .default([]),
});

export const updateWorkflowSchema = z.object({
  name: z
    .string()
    .min(2, 'Workflow name must be at least 2 characters')
    .max(200, 'Workflow name cannot exceed 200 characters')
    .trim()
    .optional(),
  description: z.string().max(2000).optional().nullable(),
  isActive: z.boolean().optional(),
  transitions: z
    .array(
      z.object({
        from: z.string().min(1, 'Transition from is required'),
        to: z.string().min(1, 'Transition to is required'),
        name: z.string().min(1, 'Transition name is required'),
        requiredRole: z.array(z.string()).optional().default([]),
      })
    )
    .optional(),
});
