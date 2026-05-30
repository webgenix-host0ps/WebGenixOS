import KnowledgeBaseRepository from './repository';
import { CreateArticleDto, UpdateArticleDto, IArticle } from './types';
import { NotFoundError, ForbiddenError } from '@utils/errors';
import logger from '@utils/logger';

class KnowledgeBaseService {
  private sanitizeArticle(article: Record<string, unknown>): IArticle {
    return {
      _id: article._id as string,
      title: article.title as string,
      content: article.content as string,
      excerpt: article.excerpt as string | undefined,
      status: article.status as IArticle['status'],
      visibility: article.visibility as IArticle['visibility'],
      category: article.category as string | undefined,
      tags: article.tags as string[],
      author: (article.author as string) || '',
      teamIds: article.teamIds as string[],
      version: article.version as number,
      createdAt: article.createdAt as Date,
      updatedAt: article.updatedAt as Date,
      isDeleted: article.isDeleted as boolean,
    };
  }

  async createArticle(data: CreateArticleDto, userId: string): Promise<IArticle> {
    const article = await KnowledgeBaseRepository.create({ ...data, author: userId });
    logger.info(`Knowledge article created: ${article.title}`);
    return this.sanitizeArticle(article.toObject());
  }

  async getArticleById(id: string, userId: string, userRole: string): Promise<IArticle> {
    const article = await KnowledgeBaseRepository.findById(id);
    if (!article) throw new NotFoundError('Article not found');

    if (article.visibility === 'private' && article.author.toString() !== userId) {
      throw new ForbiddenError('You do not have access to this article');
    }

    if (article.status === 'draft' && article.author.toString() !== userId && userRole === 'employee') {
      throw new ForbiddenError('This article is not published');
    }

    return this.sanitizeArticle(article.toObject());
  }

  async updateArticle(id: string, data: UpdateArticleDto, userId: string): Promise<IArticle> {
    const article = await KnowledgeBaseRepository.findById(id);
    if (!article) throw new NotFoundError('Article not found');

    if (article.author.toString() !== userId) {
      throw new ForbiddenError('You can only update your own articles');
    }

    const updated = await KnowledgeBaseRepository.update(id, {
      ...data,
      updatedBy: userId,
      $inc: { version: 1 },
    } as any);

    if (!updated) throw new NotFoundError('Article not found after update');
    return this.sanitizeArticle(updated.toObject());
  }

  async deleteArticle(id: string, userId: string): Promise<void> {
    const article = await KnowledgeBaseRepository.findById(id);
    if (!article) throw new NotFoundError('Article not found');

    if (article.author.toString() !== userId) {
      throw new ForbiddenError('You can only delete your own articles');
    }

    await KnowledgeBaseRepository.softDelete(id, userId);
  }

  async listArticles(
    filter: Record<string, unknown> = {},
    skip: number = 0,
    limit: number = 20,
    sort: Record<string, 1 | -1> = { updatedAt: -1 },
    userId?: string,
    userRole?: string
  ): Promise<{ articles: IArticle[]; total: number }> {
    const query: Record<string, unknown> = { ...filter };

    if (!userRole || userRole === 'employee') {
      query.$or = [
        { visibility: 'public' },
        { visibility: 'team' },
        { visibility: 'private', author: userId },
      ];
      query.status = 'published';
    }

    const { articles, total } = await KnowledgeBaseRepository.findAll(query as any, skip, limit, sort);
    return {
      articles: articles.map((a) => this.sanitizeArticle(a.toObject())),
      total,
    };
  }

  async publishArticle(id: string, userId: string): Promise<IArticle> {
    const article = await KnowledgeBaseRepository.findById(id);
    if (!article) throw new NotFoundError('Article not found');
    if (article.author.toString() !== userId) throw new ForbiddenError('Not your article');

    const updated = await KnowledgeBaseRepository.publish(id);
    if (!updated) throw new NotFoundError('Article not found');

    return this.sanitizeArticle(updated.toObject());
  }

  async getCategories(): Promise<string[]> {
    return KnowledgeBaseRepository.getCategories();
  }
}

export default new KnowledgeBaseService();
