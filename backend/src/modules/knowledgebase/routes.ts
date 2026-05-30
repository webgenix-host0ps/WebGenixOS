import { Router } from 'express';
import { authenticate, authorize } from '@middleware/auth';
import { validate } from '@middleware/validate';
import { auditLog } from '@middleware/auditLog';
import {
  getArticles,
  getArticleById,
  createArticle,
  updateArticle,
  deleteArticle,
  publishArticle,
  getCategories,
} from './controller';
import {
  createArticleSchema,
  updateArticleSchema,
  articleQuerySchema,
} from './validator';

const router = Router();

router.get('/categories', getCategories);

router.get('/', authenticate, validate(articleQuerySchema, 'query'), getArticles);
router.get('/:id', authenticate, getArticleById);
router.post('/', authenticate, validate(createArticleSchema), auditLog('CREATE_ARTICLE', 'knowledgebase'), createArticle);
router.put('/:id', authenticate, validate(updateArticleSchema), auditLog('UPDATE_ARTICLE', 'knowledgebase'), updateArticle);
router.delete('/:id', authenticate, authorize('director', 'manager'), auditLog('DELETE_ARTICLE', 'knowledgebase'), deleteArticle);
router.post('/:id/publish', authenticate, auditLog('PUBLISH_ARTICLE', 'knowledgebase'), publishArticle);

export default router;
