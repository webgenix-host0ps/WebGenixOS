import mongoose, { Schema, Document } from 'mongoose';
import { addBaseSchemaFields, baseSchemaOptions } from '@database/baseSchema';
import { ArticleStatus, ArticleVisibility } from './types';

export interface IArticleDocument extends Document {
  title: string;
  content: string;
  excerpt?: string;
  status: ArticleStatus;
  visibility: ArticleVisibility;
  category?: string;
  tags: string[];
  author: Schema.Types.ObjectId;
  teamIds: Schema.Types.ObjectId[];
  version: number;
  createdBy?: Schema.Types.ObjectId;
  updatedBy?: Schema.Types.ObjectId;
  isDeleted: boolean;
  deletedAt?: Date;
  deletedBy?: Schema.Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

const articleSchema = new Schema<IArticleDocument>(
  {
    title: {
      type: String,
      required: [true, 'Article title is required'],
      trim: true,
      maxlength: [500, 'Title cannot exceed 500 characters'],
    },
    content: {
      type: String,
      required: [true, 'Article content is required'],
    },
    excerpt: {
      type: String,
      trim: true,
      maxlength: [500, 'Excerpt cannot exceed 500 characters'],
      default: null,
    },
    status: {
      type: String,
      enum: ['draft', 'published', 'archived'] as ArticleStatus[],
      default: 'draft',
      index: true,
    },
    visibility: {
      type: String,
      enum: ['public', 'team', 'private'] as ArticleVisibility[],
      default: 'team',
      index: true,
    },
    category: {
      type: String,
      trim: true,
      index: true,
      default: null,
    },
    tags: [{ type: String, trim: true, index: true }],
    author: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Author is required'],
      index: true,
    },
    teamIds: [{
      type: Schema.Types.ObjectId,
      ref: 'Team',
    }],
    version: {
      type: Number,
      default: 1,
    },
  },
  baseSchemaOptions
);

addBaseSchemaFields(articleSchema);

articleSchema.index({ status: 1, visibility: 1, isDeleted: 1 });
articleSchema.index({ category: 1, status: 1, isDeleted: 1 });
articleSchema.index({ title: 'text', content: 'text', excerpt: 'text', tags: 'text' });

const Article = mongoose.model<IArticleDocument>('Article', articleSchema);
export default Article;
