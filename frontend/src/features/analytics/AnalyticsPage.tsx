import { useGetDashboardMetricsQuery, useGetTeamPerformanceQuery, useGetWorkloadDistributionQuery } from './analyticsApi';
import { BarChart3, TrendingUp, Users, Clock, AlertTriangle, CheckCircle } from 'lucide-react';

export function AnalyticsPage() {
  const { data: metricsData, isLoading } = useGetDashboardMetricsQuery();
  const { data: teamData } = useGetTeamPerformanceQuery();
  const { data: workloadData } = useGetWorkloadDistributionQuery();

  const metrics = metricsData?.data;
  const teamPerformance = teamData?.data || [];
  const workload = workloadData?.data || [];

  if (isLoading) return <div className="text-center py-12 text-gray-500">Loading analytics...</div>;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Leadership Dashboard</h1>
        <p className="text-gray-500 mt-1">Organization-wide metrics and insights</p>
      </div>

      {metrics && (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
              <div className="flex items-center justify-between mb-2">
                <p className="text-sm text-gray-500">Productivity Score</p>
                <TrendingUp className="h-5 w-5 text-green-500" />
              </div>
              <p className="text-3xl font-bold text-gray-900">{metrics.productivity.overallScore}%</p>
              <p className="text-xs text-gray-400 mt-1">{metrics.productivity.tasksPerMember} tasks/member</p>
            </div>
            <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
              <div className="flex items-center justify-between mb-2">
                <p className="text-sm text-gray-500">Task Completion</p>
                <CheckCircle className="h-5 w-5 text-blue-500" />
              </div>
              <p className="text-3xl font-bold text-gray-900">{metrics.tasks.completionRate}%</p>
              <p className="text-xs text-gray-400 mt-1">{metrics.tasks.completed}/{metrics.tasks.total} tasks</p>
            </div>
            <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
              <div className="flex items-center justify-between mb-2">
                <p className="text-sm text-gray-500">Team Size</p>
                <Users className="h-5 w-5 text-purple-500" />
              </div>
              <p className="text-3xl font-bold text-gray-900">{metrics.team.totalMembers}</p>
              <p className="text-xs text-gray-400 mt-1">{metrics.team.activeMembers} active</p>
            </div>
            <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
              <div className="flex items-center justify-between mb-2">
                <p className="text-sm text-gray-500">Overdue Tasks</p>
                <AlertTriangle className="h-5 w-5 text-red-500" />
              </div>
              <p className="text-3xl font-bold text-red-600">{metrics.tasks.overdue}</p>
              <p className="text-xs text-gray-400 mt-1">Need attention</p>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
              <h2 className="text-lg font-semibold mb-4">Project Overview</h2>
              <div className="grid grid-cols-2 gap-4">
                <div className="text-center p-4 bg-blue-50 rounded-lg">
                  <p className="text-2xl font-bold text-blue-600">{metrics.projects.active}</p>
                  <p className="text-xs text-blue-600">Active</p>
                </div>
                <div className="text-center p-4 bg-green-50 rounded-lg">
                  <p className="text-2xl font-bold text-green-600">{metrics.projects.completed}</p>
                  <p className="text-xs text-green-600">Completed</p>
                </div>
                <div className="text-center p-4 bg-yellow-50 rounded-lg">
                  <p className="text-2xl font-bold text-yellow-600">{metrics.projects.onHold}</p>
                  <p className="text-xs text-yellow-600">On Hold</p>
                </div>
                <div className="text-center p-4 bg-red-50 rounded-lg">
                  <p className="text-2xl font-bold text-red-600">{metrics.projects.delayed}</p>
                  <p className="text-xs text-red-600">Delayed</p>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
              <h2 className="text-lg font-semibold mb-4">Reports</h2>
              <div className="grid grid-cols-2 gap-4">
                <div className="text-center p-4 bg-blue-50 rounded-lg">
                  <p className="text-2xl font-bold text-blue-600">{metrics.reports.total}</p>
                  <p className="text-xs text-blue-600">Total</p>
                </div>
                <div className="text-center p-4 bg-green-50 rounded-lg">
                  <p className="text-2xl font-bold text-green-600">{metrics.reports.approved}</p>
                  <p className="text-xs text-green-600">Approved</p>
                </div>
                <div className="text-center p-4 bg-yellow-50 rounded-lg">
                  <p className="text-2xl font-bold text-yellow-600">{metrics.reports.pending}</p>
                  <p className="text-xs text-yellow-600">Pending</p>
                </div>
              </div>
            </div>
          </div>
        </>
      )}

      {teamPerformance.length > 0 && (
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
          <div className="p-6 border-b border-gray-100">
            <h2 className="text-lg font-semibold">Team Performance</h2>
          </div>
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="text-left px-4 py-3 text-sm font-medium text-gray-500">Member</th>
                <th className="text-center px-4 py-3 text-sm font-medium text-gray-500">Total Tasks</th>
                <th className="text-center px-4 py-3 text-sm font-medium text-gray-500">Completed</th>
                <th className="text-center px-4 py-3 text-sm font-medium text-gray-500">Completion Rate</th>
                <th className="text-center px-4 py-3 text-sm font-medium text-gray-500">Overdue</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {teamPerformance.map((member: any) => (
                <tr key={member.userId} className="hover:bg-gray-50">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <div className="h-8 w-8 rounded-full bg-blue-100 flex items-center justify-center">
                        <span className="text-xs font-medium text-blue-600">
                          {member.firstName?.charAt(0)}{member.lastName?.charAt(0)}
                        </span>
                      </div>
                      <span className="text-sm font-medium">{member.firstName} {member.lastName}</span>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-center text-sm">{member.totalTasks}</td>
                  <td className="px-4 py-3 text-center text-sm">{member.completedTasks}</td>
                  <td className="px-4 py-3 text-center">
                    <span className={`text-sm font-medium ${
                      member.completionRate >= 70 ? 'text-green-600' :
                      member.completionRate >= 40 ? 'text-yellow-600' :
                      'text-red-600'
                    }`}>
                      {Math.round(member.completionRate)}%
                    </span>
                  </td>
                  <td className="px-4 py-3 text-center">
                    <span className={`text-sm ${member.overdueTasks > 0 ? 'text-red-600 font-medium' : 'text-gray-400'}`}>
                      {member.overdueTasks}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {workload.length > 0 && (
        <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
          <h2 className="text-lg font-semibold mb-4">Workload Distribution</h2>
          <div className="space-y-3">
            {workload.map((w: any) => (
              <div key={w.userId} className="flex items-center gap-4">
                <span className="text-sm w-32 truncate">{w.firstName} {w.lastName}</span>
                <div className="flex-1 bg-gray-100 rounded-full h-3">
                  <div
                    className={`h-3 rounded-full transition-all ${
                      w.utilization > 80 ? 'bg-red-500' :
                      w.utilization > 60 ? 'bg-yellow-500' :
                      'bg-green-500'
                    }`}
                    style={{ width: `${Math.min(100, w.utilization)}%` }}
                  />
                </div>
                <span className="text-sm text-gray-500 w-16 text-right">{w.currentLoad} tasks</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
