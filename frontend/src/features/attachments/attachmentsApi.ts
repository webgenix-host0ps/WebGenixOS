import { api } from '@/services/api';
import type { ApiResponse, Attachment } from '@/types';

export const attachmentsApi = api.injectEndpoints({
  endpoints: (builder) => ({
    getAttachments: builder.query<ApiResponse<Attachment[]>, { resourceType: string; resourceId: string }>({
      query: (params) => ({ url: '/attachments', params }),
      providesTags: (_result, _error, { resourceId }) => [{ type: 'Attachments', id: resourceId }],
    }),
    uploadAttachment: builder.mutation<ApiResponse<Attachment>, FormData>({
      query: (body) => ({ url: '/attachments/upload', method: 'POST', body }),
      invalidatesTags: ['Attachments'],
    }),
    deleteAttachment: builder.mutation<ApiResponse<null>, string>({
      query: (id) => ({ url: `/attachments/${id}`, method: 'DELETE' }),
      invalidatesTags: ['Attachments'],
    }),
  }),
});

export const {
  useGetAttachmentsQuery,
  useUploadAttachmentMutation,
  useDeleteAttachmentMutation,
} = attachmentsApi;
