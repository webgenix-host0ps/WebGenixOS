import Article, { IArticleDocument } from './schema';
import { CreateArticleDto, UpdateArticleDto } from './types';
import { FilterQuery } from 'mongoose';

class KnowledgeBaseRepository {
  async create(data: CreateArticleDto & { author: string }): Promise<IArticleDocument> {
    const article = new Article(data);
    return article.save();
  }

  async findById(id: string): Promise<IArticleDocument | null> {
    return Article.findById(id)
      .populate('author', 'firstName lastName email avatar')
      .exec();
  }

  async update(id: string, data: UpdateArticleDto & { updatedBy?: string; $inc?: Record<string, number> }): Promise<IArticleDocument | null> {
    return Article.findByIdAndUpdate(
      id,
      { $set: { ...data, updatedBy: data.updatedBy } },
      { new: true, runValidators: true }
    ).exec();
  }

  async softDelete(id: string, deletedBy: string): Promise<IArticleDocument | null> {
    return Article.findByIdAndUpdate(
      id,
      { $set: { isDeleted: true, deletedAt: new Date(), deletedBy } },
      { new: true }
    ).exec();
  }

  async findAll(
    filter: FilterQuery<IArticleDocument> = {},
    skip: number = 0,
    limit: number = 20,
    sort: Record<string, 1 | -1> = { updatedAt: -1 }
  ): Promise<{ articles: IArticleDocument[]; total: number }> {
    const query = { isDeleted: false, ...filter };
    const [articles, total] = await Promise.all([
      Article.find(query)
        .populate('author', 'firstName lastName email avatar')
        .sort(sort)
        .skip(skip)
        .limit(limit)
        .exec(),
      Article.countDocuments(query).exec(),
    ]);
    return { articles, total };
  }

  async publish(id: string): Promise<IArticleDocument | null> {
    return Article.findByIdAndUpdate(
      id,
      { $set: { status: 'published' } },
      { new: true }
    ).exec();
  }

  async archive(id: string): Promise<IArticleDocument | null> {
    return Article.findByIdAndUpdate(
      id,
      { $set: { status: 'archived' } },
      { new: true }
    ).exec();
  }

  async getCategories(): Promise<string[]> {
    return Article.distinct('category', { isDeleted: false, status: 'published' }).exec();
  }
}

export default new KnowledgeBaseRepository();
