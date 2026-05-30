export type ArticleStatus = 'draft' | 'published' | 'archived';
export type ArticleVisibility = 'public' | 'team' | 'private';

export interface IArticle {
  _id: string;
  title: string;
  content: string;
  excerpt?: string;
  status: ArticleStatus;
  visibility: ArticleVisibility;
  category?: string;
  tags: string[];
  author: string;
  teamIds: string[];
  version: number;
  createdAt: Date;
  updatedAt: Date;
  isDeleted: boolean;
}

export interface CreateArticleDto {
  title: string;
  content: string;
  excerpt?: string;
  visibility?: ArticleVisibility;
  category?: string;
  tags?: string[];
  teamIds?: string[];
}

export interface UpdateArticleDto {
  title?: string;
  content?: string;
  excerpt?: string;
  status?: ArticleStatus;
  visibility?: ArticleVisibility;
  category?: string;
  tags?: string[];
  teamIds?: string[];
}
