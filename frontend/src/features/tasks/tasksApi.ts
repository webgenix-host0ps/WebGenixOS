import { api } from '@/services/api';
import type { ApiResponse, Task } from '@/types';

export const tasksApi = api.injectEndpoints({
  endpoints: (builder) => ({
    getTasks: builder.query<ApiResponse<Task[]>, Record<string, string> | void>({
      query: (params) => ({
        url: '/tasks',
        params: params || undefined,
      }),
      providesTags: ['Tasks'],
    }),

    getTaskById: builder.query<ApiResponse<Task>, string>({
      query: (id) => `/tasks/${id}`,
      providesTags: (_result, _error, id) => [{ type: 'Tasks', id }],
    }),

    getMyTasks: builder.query<ApiResponse<Task[]>, string | void>({
      query: (status) => ({
        url: '/tasks/my',
        params: status ? { status } : undefined,
      }),
      providesTags: ['Tasks'],
    }),

    getProjectTasks: builder.query<ApiResponse<Task[]>, string>({
      query: (projectId) => `/tasks/project/${projectId}`,
      providesTags: ['Tasks'],
    }),

    createTask: builder.mutation<ApiResponse<Task>, Partial<Task>>({
      query: (data) => ({
        url: '/tasks',
        method: 'POST',
        body: data,
      }),
      invalidatesTags: ['Tasks'],
    }),

    updateTask: builder.mutation<ApiResponse<Task>, { id: string; data: Partial<Task> }>({
      query: ({ id, data }) => ({
        url: `/tasks/${id}`,
        method: 'PUT',
        body: data,
      }),
      invalidatesTags: (_result, _error, { id }) => [{ type: 'Tasks', id }, 'Tasks'],
    }),

    deleteTask: builder.mutation<ApiResponse<null>, string>({
      query: (id) => ({
        url: `/tasks/${id}`,
        method: 'DELETE',
      }),
      invalidatesTags: ['Tasks'],
    }),

    claimTask: builder.mutation<ApiResponse<Task>, string>({
      query: (id) => ({
        url: `/tasks/${id}/claim`,
        method: 'POST',
      }),
      invalidatesTags: (_result, _error, id) => [{ type: 'Tasks', id }, { type: 'Tasks', id: 'LIST' }],
    }),

    unassignSelf: builder.mutation<ApiResponse<Task>, string>({
      query: (id) => ({
        url: `/tasks/${id}/unassign`,
        method: 'POST',
      }),
      invalidatesTags: (_result, _error, id) => [{ type: 'Tasks', id }, { type: 'Tasks', id: 'LIST' }],
    }),

    updateTaskStatus: builder.mutation<ApiResponse<Task>, { id: string; status: string }>({
      query: ({ id, status }) => ({
        url: `/tasks/${id}/status`,
        method: 'PATCH',
        body: { status },
      }),
      invalidatesTags: (_result, _error, { id }) => [{ type: 'Tasks', id }, 'Tasks'],
    }),

    addTaskComment: builder.mutation<ApiResponse<Task>, { id: string; content: string }>({
      query: ({ id, content }) => ({
        url: `/tasks/${id}/comments`,
        method: 'POST',
        body: { content },
      }),
      invalidatesTags: (_result, _error, { id }) => [{ type: 'Tasks', id }],
    }),

    watchTask: builder.mutation<ApiResponse<Task>, string>({
      query: (id) => ({
        url: `/tasks/${id}/watch`,
        method: 'POST',
      }),
      invalidatesTags: (_result, _error, id) => [{ type: 'Tasks', id }],
    }),

    getTaskAnalytics: builder.query<ApiResponse<Record<string, number>>, string | void>({
      query: (userId) => ({
        url: '/tasks/analytics',
        params: userId ? { userId } : undefined,
      }),
      providesTags: ['Tasks'],
    }),

    getKanbanBoard: builder.query<ApiResponse<Record<string, Task[]>>, { project?: string; sprint?: string }>({
      query: (params) => ({
        url: '/tasks/kanban',
        params,
      }),
      providesTags: ['Tasks'],
    }),

    logWork: builder.mutation<ApiResponse<Task>, { id: string; data: { hours: number; description: string; date: string } }>({
      query: ({ id, data }) => ({
        url: `/tasks/${id}/worklog`,
        method: 'POST',
        body: data,
      }),
      invalidatesTags: (_result, _error, { id }) => [{ type: 'Tasks', id }, 'Tasks'],
    }),

    bulkUpdate: builder.mutation<ApiResponse<any>, { taskIds: string[]; data: Partial<Task> }>({
      query: (body) => ({
        url: '/tasks/bulk/update',
        method: 'POST',
        body,
      }),
      invalidatesTags: ['Tasks'],
    }),

    bulkDelete: builder.mutation<ApiResponse<any>, { taskIds: string[] }>({
      query: (body) => ({
        url: '/tasks/bulk/delete',
        method: 'POST',
        body,
      }),
      invalidatesTags: ['Tasks'],
    }),

    bulkTransition: builder.mutation<ApiResponse<any>, { taskIds: string[]; status: string }>({
      query: (body) => ({
        url: '/tasks/bulk/transition',
        method: 'POST',
        body,
      }),
      invalidatesTags: ['Tasks'],
    }),

    getRoadmap: builder.query<ApiResponse<any[]>, { project?: string }>({
      query: (params) => ({
        url: '/tasks/roadmap',
        params,
      }),
      providesTags: ['Tasks'],
    }),

    getCalendarTasks: builder.query<ApiResponse<Task[]>, { start: string; end: string }>({
      query: (params) => ({
        url: '/tasks/calendar',
        params,
      }),
      providesTags: ['Tasks'],
    }),

    searchJQL: builder.query<ApiResponse<Task[]>, { jql: string }>({
      query: (params) => ({
        url: '/tasks/jql',
        params,
      }),
      providesTags: ['Tasks'],
    }),
  }),
});

export const {
  useGetTasksQuery,
  useGetTaskByIdQuery,
  useGetMyTasksQuery,
  useGetProjectTasksQuery,
  useCreateTaskMutation,
  useUpdateTaskMutation,
  useDeleteTaskMutation,
  useClaimTaskMutation,
  useUnassignSelfMutation,
  useUpdateTaskStatusMutation,
  useAddTaskCommentMutation,
  useWatchTaskMutation,
  useGetTaskAnalyticsQuery,
  useGetKanbanBoardQuery,
  useLogWorkMutation,
  useBulkUpdateMutation,
  useBulkDeleteMutation,
  useBulkTransitionMutation,
  useGetRoadmapQuery,
  useGetCalendarTasksQuery,
  useSearchJQLQuery,
} = tasksApi;
