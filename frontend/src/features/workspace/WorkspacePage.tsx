import { useGetMyTasksQuery } from '@/features/tasks/tasksApi';
import { useGetMyProjectsQuery } from '@/features/projects/projectsApi';
import { useGetNotesQuery } from '@/features/notes/notesApi';
import { Link } from 'react-router-dom';
import { CheckSquare, FolderKanban, StickyNote, Calendar } from 'lucide-react';

export function WorkspacePage() {
  const { data: tasksData } = useGetMyTasksQuery();
  const { data: projectsData } = useGetMyProjectsQuery();
  const { data: notesData } = useGetNotesQuery({ limit: '5' });

  const tasks = tasksData?.data || [];
  const projects = projectsData?.data || [];
  const notes = notesData?.data || [];

  const pendingTasks = tasks.filter(t => t.status !== 'completed' && t.status !== 'archived');
  const completedTasks = tasks.filter(t => t.status === 'completed');

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">My Workspace</h1>
        <p className="text-gray-500 mt-1">Your personal dashboard</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
          <div className="flex items-center gap-3 mb-4">
            <div className="p-2 bg-blue-100 rounded-lg">
              <CheckSquare className="h-5 w-5 text-blue-600" />
            </div>
            <h2 className="font-semibold">My Tasks</h2>
          </div>
          <p className="text-3xl font-bold text-gray-900">{pendingTasks.length}</p>
          <p className="text-sm text-gray-500">{completedTasks.length} completed</p>
          <Link to="/tasks" className="text-sm text-blue-600 hover:text-blue-700 mt-2 inline-block">
            View tasks →
          </Link>
        </div>

        <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
          <div className="flex items-center gap-3 mb-4">
            <div className="p-2 bg-green-100 rounded-lg">
              <FolderKanban className="h-5 w-5 text-green-600" />
            </div>
            <h2 className="font-semibold">Projects</h2>
          </div>
          <p className="text-3xl font-bold text-gray-900">{projects.length}</p>
          <p className="text-sm text-gray-500">Active projects</p>
          <Link to="/projects" className="text-sm text-blue-600 hover:text-blue-700 mt-2 inline-block">
            View projects →
          </Link>
        </div>

        <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
          <div className="flex items-center gap-3 mb-4">
            <div className="p-2 bg-purple-100 rounded-lg">
              <StickyNote className="h-5 w-5 text-purple-600" />
            </div>
            <h2 className="font-semibold">Notes</h2>
          </div>
          <p className="text-3xl font-bold text-gray-900">{notes.length}</p>
          <p className="text-sm text-gray-500">Personal notes</p>
          <Link to="/notes" className="text-sm text-blue-600 hover:text-blue-700 mt-2 inline-block">
            View notes →
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
          <h2 className="text-lg font-semibold mb-4">Recent Tasks</h2>
          {pendingTasks.length === 0 ? (
            <p className="text-gray-500 text-sm">No pending tasks</p>
          ) : (
            <div className="space-y-2">
              {pendingTasks.slice(0, 5).map((task) => (
                <Link
                  key={task._id}
                  to={`/tasks/${task._id}`}
                  className="flex items-center justify-between p-3 bg-gray-50 rounded-lg hover:bg-gray-100"
                >
                  <span className="text-sm">{task.title}</span>
                  <span className={`text-xs px-2 py-1 rounded ${
                    task.status === 'in_progress' ? 'bg-yellow-100 text-yellow-700' :
                    task.status === 'blocked' ? 'bg-red-100 text-red-700' :
                    task.status === 'review' ? 'bg-purple-100 text-purple-700' :
                    'bg-gray-100 text-gray-600'
                  }`}>
                    {task.status.replace('_', ' ')}
                  </span>
                </Link>
              ))}
            </div>
          )}
        </div>

        <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
          <h2 className="text-lg font-semibold mb-4">Recent Notes</h2>
          {notes.length === 0 ? (
            <p className="text-gray-500 text-sm">No notes yet</p>
          ) : (
            <div className="space-y-2">
              {notes.map((note) => (
                <Link
                  key={note._id}
                  to="/notes"
                  className="block p-3 bg-gray-50 rounded-lg hover:bg-gray-100"
                >
                  <p className="text-sm font-medium">{note.title}</p>
                  {note.category && (
                    <span className="text-xs text-gray-400">{note.category}</span>
                  )}
                </Link>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
