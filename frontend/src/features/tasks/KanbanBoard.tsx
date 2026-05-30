import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useGetKanbanBoardQuery } from './tasksApi';
import { useGetProjectsQuery } from '@/features/projects/projectsApi';

const COLUMNS = ['backlog', 'ready', 'in_progress', 'review', 'blocked', 'completed', 'archived'];
const COLUMN_LABELS: Record<string, string> = {
  backlog: 'Backlog', ready: 'Ready', in_progress: 'In Progress',
  review: 'Review', blocked: 'Blocked', completed: 'Completed', archived: 'Archived',
};
const PRIORITY_COLORS: Record<string, string> = {
  critical: 'bg-red-100 text-red-800',
  high: 'bg-orange-100 text-orange-800',
  medium: 'bg-blue-100 text-blue-800',
  low: 'bg-gray-100 text-gray-600',
  none: 'bg-gray-50 text-gray-400',
};
const ISSUE_ICONS: Record<string, string> = {
  task: '☐', story: '📖', bug: '🐛', epic: '★', subtask: '⊟',
};

export default function KanbanBoard() {
  const navigate = useNavigate();
  const [project, setProject] = useState('');
  const [sprint, setSprint] = useState('');
  const { data: projects } = useGetProjectsQuery({});
  const { data: boardData, isLoading } = useGetKanbanBoardQuery({ project: project || undefined, sprint: sprint || undefined });
  const board = boardData?.data || {};

  return (
    <div className="p-6">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold">Kanban Board</h1>
        <div className="flex gap-3">
          <select value={project} onChange={e => setProject(e.target.value)} className="border rounded px-3 py-1.5 text-sm">
            <option value="">All Projects</option>
            {projects?.data?.map((p: any) => <option key={p._id} value={p._id}>{p.name}</option>)}
          </select>
          <input placeholder="Sprint ID" value={sprint} onChange={e => setSprint(e.target.value)} className="border rounded px-3 py-1.5 text-sm w-40" />
        </div>
      </div>

      {isLoading ? (
        <div className="text-center py-20 text-gray-400">Loading board...</div>
      ) : (
        <div className="flex gap-4 overflow-x-auto pb-4">
          {COLUMNS.map(status => {
            const tasks = board[status] || [];
            return (
              <div key={status} className="flex-shrink-0 w-72 bg-gray-50 rounded-xl p-3">
                <div className="flex items-center justify-between mb-3">
                  <h3 className="font-semibold text-sm text-gray-700">{COLUMN_LABELS[status]}</h3>
                  <span className="text-xs bg-gray-200 text-gray-600 px-2 py-0.5 rounded-full">{tasks.length}</span>
                </div>
                <div className="space-y-2 min-h-[200px]">
                  {tasks.map((task: any) => (
                    <div
                      key={task._id}
                      onClick={() => navigate(`/tasks/${task._id}`)}
                      className="bg-white rounded-lg p-3 shadow-sm border cursor-pointer hover:shadow-md transition-shadow"
                    >
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-xs text-gray-400">{ISSUE_ICONS[task.issueType] || '☐'} {task.issueType}</span>
                        <span className={`text-xs px-1.5 py-0.5 rounded ${PRIORITY_COLORS[task.priority] || ''}`}>{task.priority}</span>
                      </div>
                      <p className="text-sm font-medium text-gray-800 line-clamp-2">{task.title}</p>
                      <div className="flex items-center justify-between mt-2">
                        <div className="flex -space-x-1">
                          {task.assignees?.slice(0, 3).map((a: any) => (
                            <div key={a._id} className="w-6 h-6 rounded-full bg-indigo-100 text-indigo-700 text-xs flex items-center justify-center border-2 border-white" title={`${a.firstName} ${a.lastName}`}>
                              {a.firstName?.[0]}{a.lastName?.[0]}
                            </div>
                          ))}
                          {(task.assignees?.length || 0) > 3 && (
                            <span className="w-6 h-6 rounded-full bg-gray-100 text-gray-500 text-xs flex items-center justify-center border-2 border-white">+{task.assignees.length - 3}</span>
                          )}
                        </div>
                        {task.dueDate && (
                          <span className={`text-xs ${new Date(task.dueDate) < new Date() && task.status !== 'completed' ? 'text-red-500' : 'text-gray-400'}`}>
                            {new Date(task.dueDate).toLocaleDateString()}
                          </span>
                        )}
                      </div>
                    </div>
                  ))}
                  {tasks.length === 0 && (
                    <div className="text-center py-8 text-gray-300 text-sm">No tasks</div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
