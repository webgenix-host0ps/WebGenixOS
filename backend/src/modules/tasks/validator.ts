import { z } from 'zod';

const ISSUE_TYPES = ['task', 'story', 'bug', 'epic', 'subtask'] as const;
const PRIORITIES = ['none', 'low', 'medium', 'high', 'critical'] as const;
const STATUSES = ['backlog', 'ready', 'in_progress', 'review', 'blocked', 'completed', 'archived'] as const;

export const createTaskSchema = z.object({
  title: z
    .string()
    .min(2, 'Task title must be at least 2 characters')
    .max(500, 'Task title cannot exceed 500 characters')
    .trim(),
  description: z.string().max(10000).optional().nullable(),
  issueType: z.enum(ISSUE_TYPES).optional().default('task'),
  priority: z.enum(PRIORITIES).optional().default('medium'),
  storyPoints: z.number().min(0).optional().nullable(),
  sprint: z.string().optional().nullable(),
  project: z.string().optional().nullable(),
  assignees: z.array(z.string()).optional().default([]),
  dueDate: z.string().datetime().optional().nullable(),
  originalEstimate: z.number().min(0).optional().nullable(),
  estimatedHours: z.number().min(0).optional().nullable(),
  remainingEstimate: z.number().min(0).optional().nullable(),
  tags: z.array(z.string().trim()).optional().default([]),
  labels: z.array(z.string().trim()).optional().default([]),
  isRecurring: z.boolean().optional().default(false),
  recurringPattern: z.string().optional().nullable(),
  parentTask: z.string().optional().nullable(),
  epicLink: z.string().optional().nullable(),
});

export const updateTaskSchema = z.object({
  title: z
    .string()
    .min(2, 'Task title must be at least 2 characters')
    .max(500, 'Task title cannot exceed 500 characters')
    .trim()
    .optional(),
  description: z.string().max(10000).optional().nullable(),
  issueType: z.enum(ISSUE_TYPES).optional(),
  status: z.enum(STATUSES).optional(),
  priority: z.enum(PRIORITIES).optional(),
  storyPoints: z.number().min(0).optional().nullable(),
  sprint: z.string().optional().nullable(),
  assignees: z.array(z.string()).optional(),
  dueDate: z.string().datetime().optional().nullable(),
  originalEstimate: z.number().min(0).optional().nullable(),
  estimatedHours: z.number().min(0).optional().nullable(),
  actualHours: z.number().min(0).optional().nullable(),
  remainingEstimate: z.number().min(0).optional().nullable(),
  tags: z.array(z.string().trim()).optional(),
  labels: z.array(z.string().trim()).optional(),
  isRecurring: z.boolean().optional(),
  recurringPattern: z.string().optional().nullable(),
  epicLink: z.string().optional().nullable(),
});

export const addCommentSchema = z.object({
  content: z.string().min(1, 'Comment cannot be empty').max(5000).trim(),
  mentions: z.array(z.string()).optional().default([]),
  attachments: z.array(z.string()).optional().default([]),
});

export const logWorkSchema = z.object({
  hours: z.number().min(0.25, 'Minimum 0.25 hours').max(24, 'Maximum 24 hours'),
  description: z.string().max(500).optional().default(''),
  date: z.string().datetime().optional(),
});

export const taskQuerySchema = z.object({
  page: z.string().optional().default('1'),
  limit: z.string().optional().default('20'),
  sort: z.string().optional().default('createdAt'),
  order: z.enum(['asc', 'desc']).optional().default('desc'),
  status: z.string().optional(),
  issueType: z.enum(ISSUE_TYPES).optional(),
  priority: z.enum(PRIORITIES).optional(),
  project: z.string().optional(),
  assignee: z.string().optional(),
  sprint: z.string().optional(),
  search: z.string().optional(),
  labels: z.string().optional(),
});

export const bulkTaskSchema = z.object({
  taskIds: z.array(z.string()).min(1, 'At least one task is required').max(100),
  action: z.enum(['update', 'delete', 'transition']),
  data: z.record(z.unknown()).optional(),
  status: z.enum(STATUSES).optional(),
});
