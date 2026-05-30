import { api } from '@/services/api';
import type { ApiResponse } from '@/types';

export const calendarApi = api.injectEndpoints({
  endpoints: (builder) => ({
    getCalendarTasks: builder.query<ApiResponse<any[]>, { month: number; year: number; project?: string }>({
      query: (params) => ({
        url: '/tasks/calendar',
        params,
      }),
      providesTags: ['Tasks'],
    }),
  }),
});

export const {
  useGetCalendarTasksQuery,
} = calendarApi;
