import { api } from '@/services/api';
import type { ApiResponse } from '@/types';

export interface Sprint {
  _id: string;
  name: string;
  goal?: string;
  project: { _id: string; name: string };
  status: 'planning' | 'active' | 'completed' | 'cancelled';
  startDate: string;
  endDate: string;
  tasks?: any[];
  createdBy: string;
  createdAt: string;
  updatedAt: string;
}

export const sprintsApi = api.injectEndpoints({
  endpoints: (builder) => ({
    getSprints: builder.query<ApiResponse<Sprint[]>, Record<string, string> | void>({
      query: (params) => ({
        url: '/sprints',
        params: params || undefined,
      }),
      providesTags: ['Sprints'],
    }),
    getSprintById: builder.query<ApiResponse<Sprint>, string>({
      query: (id) => `/sprints/${id}`,
      providesTags: (_result, _error, id) => [{ type: 'Sprints', id }],
    }),
    createSprint: builder.mutation<ApiResponse<Sprint>, Partial<Sprint>>({
      query: (data) => ({
        url: '/sprints',
        method: 'POST',
        body: data,
      }),
      invalidatesTags: ['Sprints'],
    }),
    updateSprint: builder.mutation<ApiResponse<Sprint>, { id: string; data: Partial<Sprint> }>({
      query: ({ id, data }) => ({
        url: `/sprints/${id}`,
        method: 'PUT',
        body: data,
      }),
      invalidatesTags: (_result, _error, { id }) => [{ type: 'Sprints', id }, 'Sprints'],
    }),
    deleteSprint: builder.mutation<ApiResponse<null>, string>({
      query: (id) => ({
        url: `/sprints/${id}`,
        method: 'DELETE',
      }),
      invalidatesTags: ['Sprints'],
    }),
    completeSprint: builder.mutation<ApiResponse<Sprint>, string>({
      query: (id) => ({
        url: `/sprints/${id}/complete`,
        method: 'POST',
      }),
      invalidatesTags: (_result, _error, id) => [{ type: 'Sprints', id }, 'Sprints', 'Tasks'],
    }),
    getSprintTasks: builder.query<ApiResponse<any[]>, string>({
      query: (id) => `/sprints/${id}/tasks`,
      providesTags: ['Tasks'],
    }),
  }),
});

export const {
  useGetSprintsQuery,
  useGetSprintByIdQuery,
  useCreateSprintMutation,
  useUpdateSprintMutation,
  useDeleteSprintMutation,
  useCompleteSprintMutation,
  useGetSprintTasksQuery,
} = sprintsApi;
