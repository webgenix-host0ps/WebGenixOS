import { api } from '@/services/api';
import type { ApiResponse } from '@/types';

export interface RoadmapItem {
  _id: string;
  title: string;
  issueType: string;
  status: string;
  priority: string;
  project: { _id: string; name: string };
  createdAt: string;
  dueDate?: string;
  startDate?: string;
  assignees?: any[];
  epic?: string;
}

export const roadmapApi = api.injectEndpoints({
  endpoints: (builder) => ({
    getRoadmap: builder.query<ApiResponse<RoadmapItem[]>, { project?: string }>({
      query: (params) => ({
        url: '/tasks/roadmap',
        params,
      }),
      providesTags: ['Tasks'],
    }),
  }),
});

export const {
  useGetRoadmapQuery,
} = roadmapApi;
