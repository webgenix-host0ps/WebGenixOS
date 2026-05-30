import { useParams, Link } from 'react-router-dom';
import { useGetSprintByIdQuery, useUpdateSprintMutation } from './sprintsApi';
import { useGetProjectTasksQuery } from '@/features/tasks/tasksApi';
import { ArrowLeft, Rocket } from 'lucide-react';

export function SprintDetail() {
  const { id } = useParams<{ id: string }>();
  const { data: sprintData, isLoading } = useGetSprintByIdQuery(id!);
  const [updateSprint] = useUpdateSprintMutation();
  const sprint = sprintData?.data;

  const projectId = typeof sprint?.project === 'object' ? sprint.project._id : sprint?.project;
  const { data: tasksData } = useGetProjectTasksQuery(projectId || '', { skip: !projectId });

  const tasks = tasksData?.data?.filter((t: any) => {
    const sprintId = typeof t.sprint === 'object' ? t.sprint?._id : t.sprint;
    return sprintId === id;
  }) || [];

  if (isLoading) return <div className="text-center py-12 text-gray-500">Loading...</div>;
  if (!sprint) return <div className="text-center py-12 text-gray-500">Sprint not found</div>;

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Link to="/sprints" className="text-gray-400 hover:text-gray-600"><ArrowLeft className="h-5 w-5" /></Link>
        <Rocket className="h-8 w-8 text-blue-600" />
        <div className="flex-1">
          <h1 className="text-2xl font-bold text-gray-900">{sprint.name}</h1>
          {sprint.goal && <p className="text-gray-500">{sprint.goal}</p>}
        </div>
        <span className={`text-sm px-3 py-1 rounded ${
          sprint.status === 'active' ? 'bg-green-100 text-green-700' :
          sprint.status === 'completed' ? 'bg-blue-100 text-blue-700' :
          sprint.status === 'planning' ? 'bg-yellow-100 text-yellow-700' : 'bg-gray-100 text-gray-500'
        }`}>{sprint.status}</span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
          <h3 className="text-sm font-medium text-gray-500">Dates</h3>
          <p className="text-sm font-semibold mt-1">{new Date(sprint.startDate).toLocaleDateString()} - {new Date(sprint.endDate).toLocaleDateString()}</p>
        </div>
        <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
          <h3 className="text-sm font-medium text-gray-500">Project</h3>
          <p className="text-sm font-semibold mt-1">{(sprint.project as any)?.name || 'N/A'}</p>
        </div>
        <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
          <h3 className="text-sm font-medium text-gray-500">Total Tasks</h3>
          <p className="text-2xl font-bold mt-1">{tasks.length}</p>
        </div>
        <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
          <h3 className="text-sm font-medium text-gray-500">Completed</h3>
          <p className="text-2xl font-bold mt-1 text-green-600">{tasks.filter((t: any) => t.status === 'completed').length}</p>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        <table className="w-full">
          <thead className="bg-gray-50">
            <tr>
              <th className="text-left px-4 py-3 text-sm font-medium text-gray-500">Task</th>
              <th className="text-left px-4 py-3 text-sm font-medium text-gray-500">Status</th>
              <th className="text-left px-4 py-3 text-sm font-medium text-gray-500">Priority</th>
              <th className="text-left px-4 py-3 text-sm font-medium text-gray-500">Story Points</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {tasks.map((task: any) => (
              <tr key={task._id} className="hover:bg-gray-50">
                <td className="px-4 py-3">
                  <Link to={`/tasks/${task._id}`} className="text-sm font-medium text-gray-900 hover:text-blue-600">{task.title}</Link>
                </td>
                <td className="px-4 py-3">
                  <span className="text-xs px-2 py-1 rounded bg-gray-100 text-gray-600">{task.status}</span>
                </td>
                <td className="px-4 py-3">
                  <span className="text-xs px-2 py-1 rounded bg-blue-100 text-blue-700">{task.priority}</span>
                </td>
                <td className="px-4 py-3 text-sm text-gray-500">{task.storyPoints || '-'}</td>
              </tr>
            ))}
            {tasks.length === 0 && (
              <tr><td colSpan={4} className="text-center py-8 text-gray-500">No tasks in this sprint</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
