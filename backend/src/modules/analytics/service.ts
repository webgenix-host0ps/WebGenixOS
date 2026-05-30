import UserRepository from '@modules/users/repository';
import Task from '@modules/tasks/schema';
import Project from '@modules/projects/schema';
import Report from '@modules/reports/schema';
import { DashboardMetrics, TeamPerformance, WorkloadDistribution } from './types';

class AnalyticsService {
  async getDashboardMetrics(): Promise<DashboardMetrics> {
    const [
      projectStats,
      taskStats,
      userStats,
      reportStats,
      taskCompletionData,
    ] = await Promise.all([
      this.getProjectMetrics(),
      this.getTaskMetrics(),
      this.getUserMetrics(),
      this.getReportMetrics(),
      this.getTaskCompletionAnalytics(),
    ]);

    const tasksPerMember = userStats.activeMembers > 0
      ? Math.round(taskStats.total / userStats.activeMembers)
      : 0;

    return {
      projects: projectStats,
      tasks: {
        ...taskStats,
        completionRate: taskCompletionData.completionRate,
        averageCompletionTime: taskCompletionData.averageCompletionTime,
      },
      team: userStats,
      reports: reportStats,
      productivity: {
        overallScore: Math.round((taskCompletionData.completionRate + reportStats.approved / Math.max(reportStats.total, 1) * 100) / 2),
        tasksPerMember,
        completionRate: taskCompletionData.completionRate,
      },
    };
  }

  private async getProjectMetrics() {
    const stats = await Project.aggregate([
      { $match: { isDeleted: false } },
      {
        $group: {
          _id: null,
          total: { $sum: 1 },
          active: { $sum: { $cond: [{ $eq: ['$status', 'active'] }, 1, 0] } },
          completed: { $sum: { $cond: [{ $eq: ['$status', 'completed'] }, 1, 0] } },
          onHold: { $sum: { $cond: [{ $eq: ['$status', 'on_hold'] }, 1, 0] } },
          planning: { $sum: { $cond: [{ $eq: ['$status', 'planning'] }, 1, 0] } },
        },
      },
    ]).exec();

    const result = stats[0] || { total: 0, active: 0, completed: 0, onHold: 0, planning: 0 };

    const overdueProjects = await Project.countDocuments({
      isDeleted: false,
      status: { $nin: ['completed', 'archived'] },
      endDate: { $lt: new Date() },
    }).exec();

    return {
      total: result.total,
      active: result.active,
      completed: result.completed,
      onHold: result.onHold,
      delayed: overdueProjects,
    };
  }

  private async getTaskMetrics() {
    const stats = await Task.aggregate([
      { $match: { isDeleted: false } },
      {
        $group: {
          _id: null,
          total: { $sum: 1 },
          completed: { $sum: { $cond: [{ $eq: ['$status', 'completed'] }, 1, 0] } },
          inProgress: { $sum: { $cond: [{ $eq: ['$status', 'in_progress'] }, 1, 0] } },
          backlog: { $sum: { $cond: [{ $eq: ['$status', 'backlog'] }, 1, 0] } },
          review: { $sum: { $cond: [{ $eq: ['$status', 'review'] }, 1, 0] } },
          blocked: { $sum: { $cond: [{ $eq: ['$status', 'blocked'] }, 1, 0] } },
        },
      },
    ]).exec();

    const result = stats[0] || { total: 0, completed: 0, inProgress: 0, backlog: 0, review: 0, blocked: 0 };

    const overdue = await Task.countDocuments({
      isDeleted: false,
      status: { $ne: 'completed' },
      dueDate: { $lt: new Date() },
    }).exec();

    return {
      total: result.total,
      completed: result.completed,
      inProgress: result.inProgress,
      backlog: result.backlog,
      overdue,
      completionRate: 0,
      averageCompletionTime: 0,
    };
  }

  private async getTaskCompletionAnalytics(): Promise<{ completionRate: number; averageCompletionTime: number }> {
    const stats = await Task.aggregate([
      { $match: { isDeleted: false } },
      {
        $group: {
          _id: null,
          totalTasks: { $sum: 1 },
          completedTasks: { $sum: { $cond: [{ $eq: ['$status', 'completed'] }, 1, 0] } },
          totalCompletionTime: {
            $sum: {
              $cond: [
                { $and: [{ $eq: ['$status', 'completed'] }, { $ne: ['$completedAt', null] }] },
                { $subtract: ['$completedAt', '$createdAt'] },
                0,
              ],
            },
          },
        },
      },
    ]).exec();

    const result = stats[0] || { totalTasks: 0, completedTasks: 0, totalCompletionTime: 0 };

    const completionRate = result.totalTasks > 0
      ? Math.round((result.completedTasks / result.totalTasks) * 100)
      : 0;

    const averageCompletionTime = result.completedTasks > 0
      ? Math.round(result.totalCompletionTime / result.completedTasks / (1000 * 60 * 60))
      : 0;

    return { completionRate, averageCompletionTime };
  }

  private async getUserMetrics() {
    const users = await UserRepository.findAll({}, 0, 1000);
    const byRole: Record<string, number> = {};

    users.users.forEach((u) => {
      const role = u.role || 'employee';
      byRole[role] = (byRole[role] || 0) + 1;
    });

    return {
      totalMembers: users.total,
      activeMembers: users.users.filter((u) => u.isActive).length,
      byRole,
    };
  }

  private async getReportMetrics() {
    const stats = await Report.aggregate([
      { $match: { isDeleted: false } },
      {
        $group: {
          _id: null,
          total: { $sum: 1 },
          submitted: { $sum: { $cond: [{ $eq: ['$status', 'submitted'] }, 1, 0] } },
          approved: { $sum: { $cond: [{ $eq: ['$status', 'approved'] }, 1, 0] } },
          draft: { $sum: { $cond: [{ $eq: ['$status', 'draft'] }, 1, 0] } },
          rejected: { $sum: { $cond: [{ $eq: ['$status', 'rejected'] }, 1, 0] } },
        },
      },
    ]).exec();

    const result = stats[0] || { total: 0, submitted: 0, approved: 0, draft: 0, rejected: 0 };

    return {
      total: result.total,
      submitted: result.submitted,
      approved: result.approved,
      pending: result.submitted,
    };
  }

  async getTeamPerformance(managerId?: string): Promise<TeamPerformance[]> {
    const matchFilter: Record<string, unknown> = { isDeleted: false };
    if (managerId) {
      // In a real app, you'd filter by team membership
    }

    const performance = await Task.aggregate([
      { $match: matchFilter },
      {
        $group: {
          _id: '$assignees',
          totalTasks: { $sum: 1 },
          completedTasks: { $sum: { $cond: [{ $eq: ['$status', 'completed'] }, 1, 0] } },
          pendingTasks: {
            $sum: {
              $cond: [{
                $in: ['$status', ['backlog', 'ready', 'in_progress', 'review', 'blocked']],
              }, 1, 0],
            },
          },
          overdueTasks: {
            $sum: {
              $cond: [
                { $and: [{ $ne: ['$status', 'completed'] }, { $lt: ['$dueDate', new Date()] }] },
                1,
                0,
              ],
            },
          },
        },
      },
      { $unwind: '$_id' },
      {
        $lookup: {
          from: 'users',
          localField: '_id',
          foreignField: '_id',
          as: 'user',
        },
      },
      { $unwind: '$user' },
      {
        $project: {
          _id: 0,
          userId: '$_id',
          firstName: '$user.firstName',
          lastName: '$user.lastName',
          email: '$user.email',
          avatar: '$user.avatar',
          totalTasks: 1,
          completedTasks: 1,
          pendingTasks: 1,
          overdueTasks: 1,
          completionRate: {
            $cond: [
              { $gt: ['$totalTasks', 0] },
              { $multiply: [{ $divide: ['$completedTasks', '$totalTasks'] }, 100] },
              0,
            ],
          },
        },
      },
      { $sort: { totalTasks: -1 } },
    ]).exec();

    return performance.map((p: Record<string, unknown>) => ({
      userId: p.userId as string,
      firstName: p.firstName as string,
      lastName: p.lastName as string,
      email: p.email as string,
      avatar: p.avatar as string | undefined,
      totalTasks: p.totalTasks as number,
      completedTasks: p.completedTasks as number,
      pendingTasks: p.pendingTasks as number,
      overdueTasks: p.overdueTasks as number,
      completionRate: Math.round(p.completionRate as number),
      reportsSubmitted: 0,
      lastActive: new Date(),
    }));
  }

  async getWorkloadDistribution(): Promise<WorkloadDistribution[]> {
    const workload = await Task.aggregate([
      { $match: { isDeleted: false, status: { $ne: 'completed' } } },
      { $unwind: '$assignees' },
      {
        $group: {
          _id: '$assignees',
          currentLoad: { $sum: 1 },
        },
      },
      {
        $lookup: {
          from: 'users',
          localField: '_id',
          foreignField: '_id',
          as: 'user',
        },
      },
      { $unwind: '$user' },
      {
        $project: {
          _id: 0,
          userId: '$_id',
          firstName: '$user.firstName',
          lastName: '$user.lastName',
          currentLoad: 1,
          capacity: 10,
          utilization: {
            $cond: [
              { $gt: [10, 0] },
              { $multiply: [{ $divide: ['$currentLoad', 10] }, 100] },
              0,
            ],
          },
        },
      },
      { $sort: { currentLoad: -1 } },
    ]).exec();

    return workload.map((w: Record<string, unknown>) => ({
      userId: w.userId as string,
      firstName: w.firstName as string,
      lastName: w.lastName as string,
      currentLoad: w.currentLoad as number,
      capacity: 10,
      utilization: Math.min(100, Math.round(w.utilization as number)),
    }));
  }
}

export default new AnalyticsService();
