import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useGetProjectsQuery, useCreateProjectMutation, useGetProjectStatsQuery } from './projectsApi';
import { Plus, FolderKanban, Filter } from 'lucide-react';
import { useAppSelector } from '@/hooks/useAppDispatch';

export function ProjectsPage() {
  const [showCreate, setShowCreate] = useState(false);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const user = useAppSelector((s) => s.auth.user);

  const { data, isLoading } = useGetProjectsQuery(statusFilter ? { status: statusFilter } : undefined);
  const { data: statsData } = useGetProjectStatsQuery(undefined, {
    skip: user?.role === 'employee',
  });
  const [createProject, { isLoading: isCreating }] = useCreateProjectMutation();

  const projects = data?.data || [];
  const stats = statsData?.data || {};

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await createProject({ name, description } as any).unwrap();
      setName('');
      setDescription('');
      setShowCreate(false);
    } catch {
      // handle error
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Projects</h1>
          <p className="text-gray-500 mt-1">Manage and track all projects</p>
        </div>
        {(user?.role === 'director' || user?.role === 'manager') && (
          <button
            onClick={() => setShowCreate(!showCreate)}
            className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
          >
            <Plus className="h-5 w-5" />
            New Project
          </button>
        )}
      </div>

      {showCreate && (
        <form onSubmit={handleCreate} className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
          <h2 className="text-lg font-semibold mb-4">Create New Project</h2>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Project Name</label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="Enter project name"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                rows={3}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="Project description (optional)"
              />
            </div>
            <button
              type="submit"
              disabled={isCreating}
              className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50"
            >
              {isCreating ? 'Creating...' : 'Create Project'}
            </button>
          </div>
        </form>
      )}

      {user?.role !== 'employee' && (
        <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
          {Object.entries(stats).map(([key, value]) => (
            <button
              key={key}
              onClick={() => setStatusFilter(statusFilter === key ? '' : key)}
              className={`p-3 rounded-lg text-center text-sm transition-colors ${
                statusFilter === key ? 'bg-blue-100 text-blue-700 ring-2 ring-blue-500' : 'bg-white border border-gray-200 hover:bg-gray-50'
              }`}
            >
              <p className="font-bold text-lg">{value as number}</p>
              <p className="capitalize">{key.replace('_', ' ')}</p>
            </button>
          ))}
        </div>
      )}

      {isLoading ? (
        <div className="text-center py-12 text-gray-500">Loading projects...</div>
      ) : projects.length === 0 ? (
        <div className="text-center py-12">
          <FolderKanban className="h-12 w-12 text-gray-300 mx-auto mb-4" />
          <p className="text-gray-500">No projects found</p>
          {(user?.role === 'director' || user?.role === 'manager') && (
            <button
              onClick={() => setShowCreate(true)}
              className="mt-4 text-blue-600 hover:text-blue-700"
            >
              Create your first project
            </button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {projects.map((project) => (
            <Link
              key={project._id}
              to={`/projects/${project._id}`}
              className="bg-white rounded-xl p-6 shadow-sm border border-gray-100 hover:shadow-md transition-shadow"
            >
              <div className="flex items-start justify-between mb-3">
                <h3 className="font-semibold text-gray-900">{project.name}</h3>
                <span className={`text-xs px-2 py-1 rounded ${
                  project.status === 'active' ? 'bg-green-100 text-green-700' :
                  project.status === 'planning' ? 'bg-blue-100 text-blue-700' :
                  project.status === 'on_hold' ? 'bg-yellow-100 text-yellow-700' :
                  project.status === 'completed' ? 'bg-gray-100 text-gray-700' :
                  'bg-red-100 text-red-700'
                }`}>
                  {project.status.replace('_', ' ')}
                </span>
              </div>
              {project.description && (
                <p className="text-sm text-gray-500 mb-4 line-clamp-2">{project.description}</p>
              )}
              <div className="flex items-center justify-between text-sm text-gray-400">
                <span>{project.members?.length || 0} members</span>
                <span>{project.milestones?.length || 0} milestones</span>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
