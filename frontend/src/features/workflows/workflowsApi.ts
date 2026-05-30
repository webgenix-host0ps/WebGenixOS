import { api } from '@/services/api';
import type { ApiResponse } from '@/types';

export interface WorkflowTransition {
  from: string;
  to: string;
  name: string;
}

export interface Workflow {
  _id: string;
  name: string;
  description?: string;
  project?: { _id: string; name: string };
  isActive: boolean;
  transitions: WorkflowTransition[];
  createdBy: string;
  createdAt: string;
  updatedAt: string;
}

export const workflowsApi = api.injectEndpoints({
  endpoints: (builder) => ({
    getWorkflows: builder.query<ApiResponse<Workflow[]>, Record<string, string> | void>({
      query: (params) => ({
        url: '/workflows',
        params: params || undefined,
      }),
      providesTags: ['Workflows'],
    }),
    getWorkflowById: builder.query<ApiResponse<Workflow>, string>({
      query: (id) => `/workflows/${id}`,
      providesTags: (_result, _error, id) => [{ type: 'Workflows', id }],
    }),
    createWorkflow: builder.mutation<ApiResponse<Workflow>, Partial<Workflow>>({
      query: (data) => ({
        url: '/workflows',
        method: 'POST',
        body: data,
      }),
      invalidatesTags: ['Workflows'],
    }),
    updateWorkflow: builder.mutation<ApiResponse<Workflow>, { id: string; data: Partial<Workflow> }>({
      query: ({ id, data }) => ({
        url: `/workflows/${id}`,
        method: 'PUT',
        body: data,
      }),
      invalidatesTags: (_result, _error, { id }) => [{ type: 'Workflows', id }, 'Workflows'],
    }),
    deleteWorkflow: builder.mutation<ApiResponse<null>, string>({
      query: (id) => ({
        url: `/workflows/${id}`,
        method: 'DELETE',
      }),
      invalidatesTags: ['Workflows'],
    }),
  }),
});

export const {
  useGetWorkflowsQuery,
  useGetWorkflowByIdQuery,
  useCreateWorkflowMutation,
  useUpdateWorkflowMutation,
  useDeleteWorkflowMutation,
} = workflowsApi;
