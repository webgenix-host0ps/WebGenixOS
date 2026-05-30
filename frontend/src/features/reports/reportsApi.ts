import { api } from '@/services/api';
import type { ApiResponse, Report } from '@/types';

export const reportsApi = api.injectEndpoints({
  endpoints: (builder) => ({
    getReports: builder.query<ApiResponse<Report[]>, Record<string, string> | void>({
      query: (params) => ({
        url: '/reports',
        params: params || undefined,
      }),
      providesTags: ['Reports'],
    }),

    getMyReports: builder.query<ApiResponse<Report[]>, string | void>({
      query: (params) => ({
        url: '/reports/my',
        params: typeof params === 'string' ? { type: params } : undefined,
      }),
      providesTags: ['Reports'],
    }),

    getReportById: builder.query<ApiResponse<Report>, string>({
      query: (id) => `/reports/${id}`,
      providesTags: (_result, _error, id) => [{ type: 'Reports', id }],
    }),

    createReport: builder.mutation<ApiResponse<Report>, Partial<Report>>({
      query: (data) => ({
        url: '/reports',
        method: 'POST',
        body: data,
      }),
      invalidatesTags: ['Reports'],
    }),

    updateReport: builder.mutation<ApiResponse<Report>, { id: string; data: Partial<Report> }>({
      query: ({ id, data }) => ({
        url: `/reports/${id}`,
        method: 'PUT',
        body: data,
      }),
      invalidatesTags: (_result, _error, { id }) => [{ type: 'Reports', id }, 'Reports'],
    }),

    submitReport: builder.mutation<ApiResponse<Report>, string>({
      query: (id) => ({
        url: `/reports/${id}/submit`,
        method: 'POST',
      }),
      invalidatesTags: (_result, _error, id) => [{ type: 'Reports', id }, 'Reports'],
    }),

    approveReport: builder.mutation<ApiResponse<Report>, string>({
      query: (id) => ({
        url: `/reports/${id}/approve`,
        method: 'POST',
      }),
      invalidatesTags: (_result, _error, id) => [{ type: 'Reports', id }, 'Reports'],
    }),

    rejectReport: builder.mutation<ApiResponse<Report>, { id: string; reason: string }>({
      query: ({ id, reason }) => ({
        url: `/reports/${id}/reject`,
        method: 'POST',
        body: { reason },
      }),
      invalidatesTags: (_result, _error, { id }) => [{ type: 'Reports', id }, 'Reports'],
    }),
  }),
});

export const {
  useGetReportsQuery,
  useGetMyReportsQuery,
  useGetReportByIdQuery,
  useCreateReportMutation,
  useUpdateReportMutation,
  useSubmitReportMutation,
  useApproveReportMutation,
  useRejectReportMutation,
} = reportsApi;
