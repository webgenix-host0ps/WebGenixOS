import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useGetTasksQuery, useCreateTaskMutation, useUpdateTaskStatusMutation } from './tasksApi';
import { useGetProjectsQuery } from '@/features/projects/projectsApi';
import { Plus, CheckSquare, Filter } from 'lucide-react';
import { useAppSelector } from '@/hooks/useAppDispatch';

export function TasksPage() {
  const [showCreate, setShowCreate] = useState(false);
  const [statusFilter, setStatusFilter] = useState('');
  const [title, setTitle] = useState('');
  const [projectId, setProjectId] = useState('');
  const [priority, setPriority] = useState<'low' | 'medium' | 'high' | 'critical'>('medium');
  const user = useAppSelector((s) => s.auth.user);

  const { data, isLoading } = useGetTasksQuery(statusFilter ? { status: statusFilter } : undefined);
  const { data: projectsData } = useGetProjectsQuery();
  const [createTask, { isLoading: isCreating }] = useCreateTaskMutation();
  const [updateStatus] = useUpdateTaskStatusMutation();

  const tasks = data?.data || [];
  const projects = projectsData?.data || [];

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await createTask({
        title,
        project: projectId || undefined,
        priority,
      } as any).unwrap();
      setTitle('');
      setProjectId('');
      setPriority('medium');
      setShowCreate(false);
    } catch {
      // handle error
    }
  };

  const handleStatusChange = async (taskId: string, newStatus: string) => {
    try {
      await updateStatus({ id: taskId, status: newStatus }).unwrap();
    } catch {
      // handle error
    }
  };

  const statusColors: Record<string, string> = {
    backlog: 'bg-gray-100 text-gray-600',
    ready: 'bg-blue-100 text-blue-700',
    in_progress: 'bg-yellow-100 text-yellow-700',
    review: 'bg-purple-100 text-purple-700',
    blocked: 'bg-red-100 text-red-700',
    completed: 'bg-green-100 text-green-700',
    archived: 'bg-gray-100 text-gray-400',
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Tasks</h1>
          <p className="text-gray-500 mt-1">Track and manage all tasks</p>
        </div>
        <button
          onClick={() => setShowCreate(!showCreate)}
          className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
        >
          <Plus className="h-5 w-5" />
          New Task
        </button>
      </div>

      {showCreate && (
        <form onSubmit={handleCreate} className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
          <h2 className="text-lg font-semibold mb-4">Create New Task</h2>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Task Title</label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="What needs to be done?"
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Project</label>
                <select
                  value={projectId}
                  onChange={(e) => setProjectId(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="">No project</option>
                  {projects.map((p) => (
                    <option key={p._id} value={p._id}>{p.name}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Priority</label>
                <select
                  value={priority}
                  onChange={(e) => setPriority(e.target.value as any)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="low">Low</option>
                  <option value="medium">Medium</option>
                  <option value="high">High</option>
                  <option value="critical">Critical</option>
                </select>
              </div>
            </div>
            <button
              type="submit"
              disabled={isCreating}
              className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50"
            >
              {isCreating ? 'Creating...' : 'Create Task'}
            </button>
          </div>
        </form>
      )}

      <div className="flex gap-2 flex-wrap">
        {['backlog', 'ready', 'in_progress', 'review', 'blocked', 'completed'].map((status) => (
          <button
            key={status}
            onClick={() => setStatusFilter(statusFilter === status ? '' : status)}
            className={`px-3 py-1.5 rounded-lg text-sm transition-colors ${
              statusFilter === status ? 'ring-2 ring-blue-500 ' + (statusColors[status] || '') :
              'bg-white border border-gray-200 hover:bg-gray-50'
            }`}
          >
            {status.replace('_', ' ')}
          </button>
        ))}
      </div>

      {isLoading ? (
        <div className="text-center py-12 text-gray-500">Loading tasks...</div>
      ) : tasks.length === 0 ? (
        <div className="text-center py-12">
          <CheckSquare className="h-12 w-12 text-gray-300 mx-auto mb-4" />
          <p className="text-gray-500">No tasks found</p>
          <button onClick={() => setShowCreate(true)} className="mt-4 text-blue-600 hover:text-blue-700">
            Create your first task
          </button>
        </div>
      ) : (
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="text-left px-4 py-3 text-sm font-medium text-gray-500">Task</th>
                <th className="text-left px-4 py-3 text-sm font-medium text-gray-500">Status</th>
                <th className="text-left px-4 py-3 text-sm font-medium text-gray-500">Priority</th>
                <th className="text-left px-4 py-3 text-sm font-medium text-gray-500">Project</th>
                <th className="text-left px-4 py-3 text-sm font-medium text-gray-500">Assignees</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {tasks.map((task: any) => (
                <tr key={task._id} className="hover:bg-gray-50">
                  <td className="px-4 py-3">
                    <Link to={`/tasks/${task._id}`} className="text-sm font-medium text-gray-900 hover:text-blue-600">
                      {task.title}
                    </Link>
                  </td>
                  <td className="px-4 py-3">
                    <select
                      value={task.status}
                      onChange={(e) => handleStatusChange(task._id, e.target.value)}
                      className={`text-xs px-2 py-1 rounded border-0 cursor-pointer ${statusColors[task.status] || ''}`}
                    >
                      <option value="backlog">Backlog</option>
                      <option value="ready">Ready</option>
                      <option value="in_progress">In Progress</option>
                      <option value="review">Review</option>
                      <option value="blocked">Blocked</option>
                      <option value="completed">Completed</option>
                    </select>
                  </td>
                  <td className="px-4 py-3">
                    <span className={`text-xs px-2 py-1 rounded ${
                      task.priority === 'critical' ? 'bg-red-100 text-red-700' :
                      task.priority === 'high' ? 'bg-orange-100 text-orange-700' :
                      task.priority === 'medium' ? 'bg-blue-100 text-blue-700' :
                      'bg-gray-100 text-gray-600'
                    }`}>
                      {task.priority}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-sm text-gray-500">
                    {task.project?.name || '-'}
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex -space-x-2">
                      {(task.assignees || []).slice(0, 3).map((a: any, i: number) => (
                        <div
                          key={i}
                          className="h-7 w-7 rounded-full bg-blue-100 border-2 border-white flex items-center justify-center"
                        >
                          <span className="text-xs font-medium text-blue-600">
                            {a?.firstName?.charAt(0) || '?'}
                          </span>
                        </div>
                      ))}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
