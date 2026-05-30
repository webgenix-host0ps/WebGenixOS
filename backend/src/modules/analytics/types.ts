export interface DashboardMetrics {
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

export interface TeamPerformance {
  userId: string;
  firstName: string;
  lastName: string;
  email: string;
  avatar?: string;
  totalTasks: number;
  completedTasks: number;
  pendingTasks: number;
  overdueTasks: number;
  completionRate: number;
  reportsSubmitted: number;
  lastActive: Date;
}

export interface WorkloadDistribution {
  userId: string;
  firstName: string;
  lastName: string;
  currentLoad: number;
  capacity: number;
  utilization: number;
}
