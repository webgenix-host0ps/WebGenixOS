import { api } from '@/services/api';
import type { ApiResponse } from '@/types';

interface DashboardMetrics {
  projects: {
    total: number;
    active: number;
    completed: number;
    onHold: number;
    delayed: number;
  };
  tasks: {
    total: number;
    completed: number;
    inProgress: number;
    backlog: number;
    overdue: number;
    completionRate: number;
    averageCompletionTime: number;
  };
  team: {
    totalMembers: number;
    activeMembers: number;
    byRole: Record<string, number>;
  };
  reports: {
    total: number;
    submitted: number;
    approved: number;
    pending: number;
  };
  productivity: {
    overallScore: number;
    tasksPerMember: number;
    completionRate: number;
  };
}

interface TeamPerformance {
  userId: string;
  firstName: string;
  lastName: string;
  email: string;
  totalTasks: number;
  completedTasks: number;
  completionRate: number;
}

interface WorkloadDistribution {
  userId: string;
  firstName: string;
  lastName: string;
  currentLoad: number;
  utilization: number;
}

export const analyticsApi = api.injectEndpoints({
  endpoints: (builder) => ({
    getDashboardMetrics: builder.query<ApiResponse<DashboardMetrics>, void>({
      query: () => '/analytics/dashboard',
      providesTags: ['Analytics'],
    }),

    getTeamPerformance: builder.query<ApiResponse<TeamPerformance[]>, void>({
      query: () => '/analytics/team-performance',
      providesTags: ['Analytics'],
    }),

    getWorkloadDistribution: builder.query<ApiResponse<WorkloadDistribution[]>, void>({
      query: () => '/analytics/workload',
      providesTags: ['Analytics'],
    }),
  }),
});

export const {
  useGetDashboardMetricsQuery,
  useGetTeamPerformanceQuery,
  useGetWorkloadDistributionQuery,
} = analyticsApi;
