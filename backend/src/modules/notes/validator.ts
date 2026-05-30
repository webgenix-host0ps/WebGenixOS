import { z } from 'zod';

export const createNoteSchema = z.object({
  title: z
    .string()
    .min(1, 'Title is required')
    .max(500, 'Title cannot exceed 500 characters')
    .trim(),
  content: z.string().min(1, 'Content is required'),
  category: z.string().trim().optional().nullable(),
  tags: z.array(z.string().trim()).optional().default([]),
  color: z.string().optional().nullable(),
});

export const updateNoteSchema = z.object({
  title: z
    .string()
    .min(1)
    .max(500)
    .trim()
    .optional(),
  content: z.string().optional(),
  category: z.string().trim().optional().nullable(),
  tags: z.array(z.string().trim()).optional(),
  isPinned: z.boolean().optional(),
  color: z.string().optional().nullable(),
});

export const noteQuerySchema = z.object({
  page: z.string().optional().default('1'),
  limit: z.string().optional().default('20'),
  category: z.string().optional(),
  tag: z.string().optional(),
  search: z.string().optional(),
});
