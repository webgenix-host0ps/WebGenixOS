import { z } from 'zod';

export const createArticleSchema = z.object({
  title: z
    .string()
    .min(3, 'Title must be at least 3 characters')
    .max(500, 'Title cannot exceed 500 characters')
    .trim(),
  content: z.string().min(10, 'Content must be at least 10 characters'),
  excerpt: z.string().max(500).trim().optional().nullable(),
  visibility: z.enum(['public', 'team', 'private']).optional().default('team'),
  category: z.string().trim().optional().nullable(),
  tags: z.array(z.string().trim()).optional().default([]),
  teamIds: z.array(z.string()).optional().default([]),
});

export const updateArticleSchema = z.object({
  title: z.string().min(3).max(500).trim().optional(),
  content: z.string().optional(),
  excerpt: z.string().max(500).trim().optional().nullable(),
  status: z.enum(['draft', 'published', 'archived']).optional(),
  visibility: z.enum(['public', 'team', 'private']).optional(),
  category: z.string().trim().optional().nullable(),
  tags: z.array(z.string().trim()).optional(),
  teamIds: z.array(z.string()).optional(),
});

export const articleQuerySchema = z.object({
  page: z.string().optional().default('1'),
  limit: z.string().optional().default('20'),
  sort: z.string().optional().default('updatedAt'),
  order: z.enum(['asc', 'desc']).optional().default('desc'),
  category: z.string().optional(),
  status: z.enum(['draft', 'published', 'archived']).optional(),
  search: z.string().optional(),
});
