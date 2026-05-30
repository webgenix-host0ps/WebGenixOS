import { api } from '@/services/api';
import type { ApiResponse, Project } from '@/types';

export const projectsApi = api.injectEndpoints({
  endpoints: (builder) => ({
    getProjects: builder.query<ApiResponse<Project[]>, Record<string, string> | void>({
      query: (params) => ({
        url: '/projects',
        params: params || undefined,
      }),
      providesTags: ['Projects'],
    }),

    getProjectById: builder.query<ApiResponse<Project>, string>({
      query: (id) => `/projects/${id}`,
      providesTags: (_result, _error, id) => [{ type: 'Projects', id }],
    }),

    getMyProjects: builder.query<ApiResponse<Project[]>, void>({
      query: () => '/projects/my',
      providesTags: ['Projects'],
    }),

    createProject: builder.mutation<ApiResponse<Project>, Partial<Project>>({
      query: (data) => ({
        url: '/projects',
        method: 'POST',
        body: data,
      }),
      invalidatesTags: ['Projects'],
    }),

    updateProject: builder.mutation<ApiResponse<Project>, { id: string; data: Partial<Project> }>({
      query: ({ id, data }) => ({
        url: `/projects/${id}`,
        method: 'PUT',
        body: data,
      }),
      invalidatesTags: (_result, _error, { id }) => [{ type: 'Projects', id }, 'Projects'],
    }),

    deleteProject: builder.mutation<ApiResponse<null>, string>({
      query: (id) => ({
        url: `/projects/${id}`,
        method: 'DELETE',
      }),
      invalidatesTags: ['Projects'],
    }),

    addProjectMember: builder.mutation<ApiResponse<Project>, { id: string; userId: string; role?: string }>({
      query: ({ id, userId, role }) => ({
        url: `/projects/${id}/members`,
        method: 'POST',
        body: { userId, role },
      }),
      invalidatesTags: (_result, _error, { id }) => [{ type: 'Projects', id }],
    }),

    removeProjectMember: builder.mutation<ApiResponse<Project>, { id: string; memberId: string }>({
      query: ({ id, memberId }) => ({
        url: `/projects/${id}/members/${memberId}`,
        method: 'DELETE',
      }),
      invalidatesTags: (_result, _error, { id }) => [{ type: 'Projects', id }],
    }),

    addMilestone: builder.mutation<ApiResponse<Project>, { id: string; data: { title: string; description?: string; dueDate?: string } }>({
      query: ({ id, data }) => ({
        url: `/projects/${id}/milestones`,
        method: 'POST',
        body: data,
      }),
      invalidatesTags: (_result, _error, { id }) => [{ type: 'Projects', id }],
    }),

    getProjectStats: builder.query<ApiResponse<Record<string, number>>, void>({
      query: () => '/projects/stats',
      providesTags: ['Projects'],
    }),
  }),
});

export const {
  useGetProjectsQuery,
  useGetProjectByIdQuery,
  useGetMyProjectsQuery,
  useCreateProjectMutation,
  useUpdateProjectMutation,
  useDeleteProjectMutation,
  useAddProjectMemberMutation,
  useRemoveProjectMemberMutation,
  useAddMilestoneMutation,
  useGetProjectStatsQuery,
} = projectsApi;
