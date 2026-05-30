import { Response } from 'express';
import KnowledgeBaseService from './service';
import { asyncHandler } from '@utils/asyncHandler';
import { sendSuccess, sendCreated, sendPaginated } from '@utils/response';
import { parsePaginationParams } from '@utils/pagination';
import { AuthRequest } from '@middleware/auth';

export const getArticles = asyncHandler(async (req: AuthRequest, res: Response) => {
  const { page, limit, sort, order } = parsePaginationParams(req.query);
  const filter: Record<string, unknown> = {};

  if (req.query.category) filter.category = req.query.category;
  if (req.query.status) filter.status = req.query.status;
  if (req.query.search) {
    filter.$text = { $search: req.query.search as string };
  }

  const sortObj: Record<string, 1 | -1> = { [sort]: order === 'asc' ? 1 : -1 };
  const skip = (page - 1) * limit;

  const result = await KnowledgeBaseService.listArticles(
    filter, skip, limit, sortObj,
    req.user?.id, req.user?.role
  );
  sendPaginated(res, result.articles, result.total, page, limit);
});

export const getArticleById = asyncHandler(async (req: AuthRequest, res: Response) => {
  const article = await KnowledgeBaseService.getArticleById(req.params.id, req.user!.id, req.user!.role);
  sendSuccess(res, article);
});

export const createArticle = asyncHandler(async (req: AuthRequest, res: Response) => {
  const article = await KnowledgeBaseService.createArticle(req.body, req.user!.id);
  sendCreated(res, article, 'Article created successfully');
});

export const updateArticle = asyncHandler(async (req: AuthRequest, res: Response) => {
  const article = await KnowledgeBaseService.updateArticle(req.params.id, req.body, req.user!.id);
  sendSuccess(res, article, 'Article updated successfully');
});

export const deleteArticle = asyncHandler(async (req: AuthRequest, res: Response) => {
  await KnowledgeBaseService.deleteArticle(req.params.id, req.user!.id);
  sendSuccess(res, null, 'Article deleted successfully');
});

export const publishArticle = asyncHandler(async (req: AuthRequest, res: Response) => {
  const article = await KnowledgeBaseService.publishArticle(req.params.id, req.user!.id);
  sendSuccess(res, article, 'Article published');
});

export const getCategories = asyncHandler(async (_req: AuthRequest, res: Response) => {
  const categories = await KnowledgeBaseService.getCategories();
  sendSuccess(res, categories);
});
