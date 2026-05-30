import { api } from '@/services/api';
import type { ApiResponse, KnowledgeArticle } from '@/types';

export const knowledgeBaseApi = api.injectEndpoints({
  endpoints: (builder) => ({
    getArticles: builder.query<ApiResponse<KnowledgeArticle[]>, Record<string, string> | void>({
      query: (params) => ({
        url: '/knowledge-base',
        params: params || undefined,
      }),
      providesTags: ['KnowledgeBase'],
    }),

    getArticleById: builder.query<ApiResponse<KnowledgeArticle>, string>({
      query: (id) => `/knowledge-base/${id}`,
      providesTags: (_result, _error, id) => [{ type: 'KnowledgeBase', id }],
    }),

    createArticle: builder.mutation<ApiResponse<KnowledgeArticle>, Partial<KnowledgeArticle>>({
      query: (data) => ({
        url: '/knowledge-base',
        method: 'POST',
        body: data,
      }),
      invalidatesTags: ['KnowledgeBase'],
    }),

    updateArticle: builder.mutation<ApiResponse<KnowledgeArticle>, { id: string; data: Partial<KnowledgeArticle> }>({
      query: ({ id, data }) => ({
        url: `/knowledge-base/${id}`,
        method: 'PUT',
        body: data,
      }),
      invalidatesTags: (_result, _error, { id }) => [{ type: 'KnowledgeBase', id }, 'KnowledgeBase'],
    }),

    deleteArticle: builder.mutation<ApiResponse<null>, string>({
      query: (id) => ({
        url: `/knowledge-base/${id}`,
        method: 'DELETE',
      }),
      invalidatesTags: ['KnowledgeBase'],
    }),

    publishArticle: builder.mutation<ApiResponse<KnowledgeArticle>, string>({
      query: (id) => ({
        url: `/knowledge-base/${id}/publish`,
        method: 'POST',
      }),
      invalidatesTags: (_result, _error, id) => [{ type: 'KnowledgeBase', id }, 'KnowledgeBase'],
    }),

    getCategories: builder.query<ApiResponse<string[]>, void>({
      query: () => '/knowledge-base/categories',
    }),
  }),
});

export const {
  useGetArticlesQuery,
  useGetArticleByIdQuery,
  useCreateArticleMutation,
  useUpdateArticleMutation,
  useDeleteArticleMutation,
  usePublishArticleMutation,
  useGetCategoriesQuery,
} = knowledgeBaseApi;
