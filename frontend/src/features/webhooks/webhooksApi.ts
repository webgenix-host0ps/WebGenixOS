import { api } from '@/services/api';
import type { ApiResponse } from '@/types';

export interface Webhook {
  _id: string;
  name: string;
  url: string;
  events: string[];
  project?: string;
  isActive: boolean;
  lastTriggeredAt?: string;
  createdBy: string;
  createdAt: string;
  updatedAt: string;
}

export const webhooksApi = api.injectEndpoints({
  endpoints: (builder) => ({
    getWebhooks: builder.query<ApiResponse<Webhook[]>, Record<string, string> | void>({
      query: (params) => ({
        url: '/webhooks',
        params: params || undefined,
      }),
      providesTags: ['Webhooks'],
    }),
    createWebhook: builder.mutation<ApiResponse<Webhook>, Partial<Webhook>>({
      query: (data) => ({
        url: '/webhooks',
        method: 'POST',
        body: data,
      }),
      invalidatesTags: ['Webhooks'],
    }),
    updateWebhook: builder.mutation<ApiResponse<Webhook>, { id: string; data: Partial<Webhook> }>({
      query: ({ id, data }) => ({
        url: `/webhooks/${id}`,
        method: 'PUT',
        body: data,
      }),
      invalidatesTags: (_result, _error, { id }) => [{ type: 'Webhooks', id }, 'Webhooks'],
    }),
    deleteWebhook: builder.mutation<ApiResponse<null>, string>({
      query: (id) => ({
        url: `/webhooks/${id}`,
        method: 'DELETE',
      }),
      invalidatesTags: ['Webhooks'],
    }),
    toggleWebhook: builder.mutation<ApiResponse<Webhook>, string>({
      query: (id) => ({
        url: `/webhooks/${id}/toggle`,
        method: 'PATCH',
      }),
      invalidatesTags: (_result, _error, id) => [{ type: 'Webhooks', id }, 'Webhooks'],
    }),
  }),
});

export const {
  useGetWebhooksQuery,
  useCreateWebhookMutation,
  useUpdateWebhookMutation,
  useDeleteWebhookMutation,
  useToggleWebhookMutation,
} = webhooksApi;
