import { useGetDashboardMetricsQuery } from '@/features/analytics/analyticsApi';
import { useGetMyTasksQuery } from '@/features/tasks/tasksApi';
import { useGetMyProjectsQuery } from '@/features/projects/projectsApi';
import { useAppSelector } from '@/hooks/useAppDispatch';
import { Link } from 'react-router-dom';
import {
  FolderKanban, CheckSquare, Users, FileText,
  TrendingUp, Clock, AlertTriangle,
} from 'lucide-react';

export function DashboardPage() {
  const user = useAppSelector((s) => s.auth.user);
  const { data: metricsData, isLoading: metricsLoading } = useGetDashboardMetricsQuery(undefined, {
    skip: user?.role === 'employee',
  });
  const { data: myTasks } = useGetMyTasksQuery();
  const { data: myProjects } = useGetMyProjectsQuery();

  const metrics = metricsData?.data;

  const StatCard = ({ title, value, icon: Icon, color, link }: {
    title: string; value: string | number; icon: React.ElementType; color: string; link?: string;
  }) => {
    const content = (
      <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100 hover:shadow-md transition-shadow">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm text-gray-500">{title}</p>
            <p className="text-2xl font-bold mt-1">{value}</p>
          </div>
          <div className={`p-3 rounded-lg ${color}`}>
            <Icon className="h-6 w-6 text-white" />
          </div>
        </div>
      </div>
    );

    if (link) return <Link to={link}>{content}</Link>;
    return content;
  };

  const taskStats = myTasks?.data?.reduce((acc, t) => {
    acc.total++;
    if (t.status === 'completed') acc.completed++;
    if (t.status === 'in_progress') acc.inProgress++;
    if (t.status === 'blocked') acc.blocked++;
    return acc;
  }, { total: 0, completed: 0, inProgress: 0, blocked: 0 }) || { total: 0, completed: 0, inProgress: 0, blocked: 0 };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">
          Welcome back, {user?.firstName}
        </h1>
        <p className="text-gray-500 mt-1">Here's your overview for today</p>
      </div>

      {user?.role !== 'employee' && metrics && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard title="Total Projects" value={metrics.projects.total} icon={FolderKanban} color="bg-blue-500" link="/projects" />
          <StatCard title="Active Tasks" value={metrics.tasks.inProgress} icon={CheckSquare} color="bg-green-500" link="/tasks" />
          <StatCard title="Team Members" value={metrics.team.totalMembers} icon={Users} color="bg-purple-500" link="/users" />
          <StatCard title="Productivity" value={`${metrics.productivity.overallScore}%`} icon={TrendingUp} color="bg-orange-500" link="/analytics" />
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
            <h2 className="text-lg font-semibold mb-4">My Tasks</h2>
            {taskStats.total > 0 ? (
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
                <div className="text-center p-3 bg-gray-50 rounded-lg">
                  <p className="text-2xl font-bold text-gray-900">{taskStats.total}</p>
                  <p className="text-xs text-gray-500">Total</p>
                </div>
                <div className="text-center p-3 bg-green-50 rounded-lg">
                  <p className="text-2xl font-bold text-green-600">{taskStats.completed}</p>
                  <p className="text-xs text-green-600">Completed</p>
                </div>
                <div className="text-center p-3 bg-blue-50 rounded-lg">
                  <p className="text-2xl font-bold text-blue-600">{taskStats.inProgress}</p>
                  <p className="text-xs text-blue-600">In Progress</p>
                </div>
                <div className="text-center p-3 bg-red-50 rounded-lg">
                  <p className="text-2xl font-bold text-red-600">{taskStats.blocked}</p>
                  <p className="text-xs text-red-600">Blocked</p>
                </div>
              </div>
            ) : (
              <p className="text-gray-500 text-sm">No tasks assigned yet</p>
            )}
            {myTasks?.data?.slice(0, 5).map((task) => (
              <Link
                key={task._id}
                to={`/tasks/${task._id}`}
                className="flex items-center justify-between py-2 border-b border-gray-50 last:border-0 hover:bg-gray-50 px-2 rounded"
              >
                <div className="flex items-center gap-3">
                  <span className={`w-2 h-2 rounded-full ${
                    task.status === 'completed' ? 'bg-green-500' :
                    task.status === 'in_progress' ? 'bg-blue-500' :
                    task.status === 'blocked' ? 'bg-red-500' :
                    'bg-gray-300'
                  }`} />
                  <span className="text-sm">{task.title}</span>
                </div>
                <span className={`text-xs px-2 py-1 rounded ${
                  task.priority === 'critical' ? 'bg-red-100 text-red-700' :
                  task.priority === 'high' ? 'bg-orange-100 text-orange-700' :
                  'bg-gray-100 text-gray-600'
                }`}>
                  {task.priority}
                </span>
              </Link>
            ))}
            {myTasks && myTasks.data?.length > 5 && (
              <Link to="/tasks" className="text-sm text-blue-600 hover:text-blue-700 mt-2 inline-block">
                View all tasks →
              </Link>
            )}
          </div>
        </div>

        <div className="space-y-6">
          <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
            <h2 className="text-lg font-semibold mb-4">Quick Stats</h2>
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-600 flex items-center gap-2">
                  <Clock className="h-4 w-4" /> My Projects
                </span>
                <span className="font-semibold">{myProjects?.data?.length || 0}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-600 flex items-center gap-2">
                  <AlertTriangle className="h-4 w-4" /> Blocked Tasks
                </span>
                <span className="font-semibold text-red-600">{taskStats.blocked}</span>
              </div>
            </div>
          </div>

          {myProjects?.data && myProjects.data.length > 0 && (
            <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
              <h2 className="text-lg font-semibold mb-4">Active Projects</h2>
              <div className="space-y-2">
                {myProjects.data.slice(0, 4).map((project) => (
                  <Link
                    key={project._id}
                    to={`/projects/${project._id}`}
                    className="flex items-center justify-between py-1 hover:bg-gray-50 px-2 rounded"
                  >
                    <span className="text-sm truncate">{project.name}</span>
                    <span className={`text-xs px-2 py-0.5 rounded ${
                      project.status === 'active' ? 'bg-green-100 text-green-700' :
                      project.status === 'on_hold' ? 'bg-yellow-100 text-yellow-700' :
                      'bg-gray-100 text-gray-600'
                    }`}>
                      {project.status}
                    </span>
                  </Link>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
