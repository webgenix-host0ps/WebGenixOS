import { useGetKanbanBoardQuery } from '../tasksApi';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useGetProjectsQuery } from '@/features/projects/projectsApi';
import { useGetSprintsQuery } from '@/features/sprints/sprintsApi';

export function KanbanBoard() {
  const [project, setProject] = useState('');
  const [sprint, setSprint] = useState('');
  const { data: kanbanData, isLoading } = useGetKanbanBoardQuery({ project: project || undefined, sprint: sprint || undefined });
  const { data: projectsData } = useGetProjectsQuery();
  const { data: sprintsData } = useGetSprintsQuery(project ? { project } : undefined);

  const columns = kanbanData?.data || {};
  const columnOrder = ['backlog', 'ready', 'in_progress', 'review', 'blocked', 'completed'];
  const columnLabels: Record<string, string> = {
    backlog: 'Backlog', ready: 'Ready', in_progress: 'In Progress',
    review: 'Review', blocked: 'Blocked', completed: 'Completed',
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900">Task Board</h1>
        <Link to="/tasks" className="text-sm text-blue-600 hover:text-blue-700">List View</Link>
      </div>
      <div className="flex gap-4">
        <select value={project} onChange={(e) => { setProject(e.target.value); setSprint(''); }} className="px-3 py-2 border border-gray-300 rounded-md text-sm">
          <option value="">All Projects</option>
          {(projectsData?.data || []).map((p: any) => <option key={p._id} value={p._id}>{p.name}</option>)}
        </select>
        <select value={sprint} onChange={(e) => setSprint(e.target.value)} className="px-3 py-2 border border-gray-300 rounded-md text-sm">
          <option value="">All Sprints</option>
          {(sprintsData?.data || []).map((s: any) => <option key={s._id} value={s._id}>{s.name}</option>)}
        </select>
      </div>
      {isLoading ? <div className="text-center py-12 text-gray-500">Loading board...</div> : (
        <div className="flex gap-4 overflow-x-auto pb-4">
          {columnOrder.map((status) => {
            const tasks = columns[status] || [];
            return (
              <div key={status} className="flex-shrink-0 w-72 bg-gray-50 rounded-xl p-4">
                <h3 className="text-sm font-semibold text-gray-700 mb-3 capitalize">{columnLabels[status]} ({tasks.length})</h3>
                <div className="space-y-3">
                  {tasks.map((task: any) => (
                    <Link key={task._id} to={`/tasks/${task._id}`} className="block bg-white rounded-lg p-3 shadow-sm border border-gray-100 hover:shadow-md transition-shadow">
                      <p className="text-sm font-medium text-gray-900">{task.title}</p>
                      <div className="flex items-center gap-2 mt-2">
                        <span className={`text-xs px-1.5 py-0.5 rounded ${
                          task.priority === 'critical' ? 'bg-red-100 text-red-700' :
                          task.priority === 'high' ? 'bg-orange-100 text-orange-700' :
                          task.priority === 'medium' ? 'bg-blue-100 text-blue-700' : 'bg-gray-100 text-gray-600'
                        }`}>{task.priority}</span>
                        {task.storyPoints && <span className="text-xs text-gray-400">{task.storyPoints}pts</span>}
                      </div>
                    </Link>
                  ))}
                  {tasks.length === 0 && <p className="text-xs text-gray-400 text-center py-4">No tasks</p>}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
