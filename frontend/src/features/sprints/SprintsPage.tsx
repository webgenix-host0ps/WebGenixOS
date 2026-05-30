import { useState } from 'react';
import { useGetSprintsQuery, useCreateSprintMutation, useDeleteSprintMutation, useCompleteSprintMutation, useGetSprintTasksQuery } from './sprintsApi';
import { useGetProjectsQuery } from '@/features/projects/projectsApi';
import Modal from '@/components/ui/Modal';
import { Plus, ChevronDown, ChevronRight, CheckCircle, Trash2 } from 'lucide-react';

const STATUS_STYLES: Record<string, string> = {
  planning: 'bg-yellow-100 text-yellow-700',
  active: 'bg-green-100 text-green-700',
  completed: 'bg-blue-100 text-blue-700',
  cancelled: 'bg-gray-100 text-gray-500',
};

export function SprintsPage() {
  const [showCreate, setShowCreate] = useState(false);
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [confirmDelete, setConfirmDelete] = useState<string | null>(null);

  const [name, setName] = useState('');
  const [goal, setGoal] = useState('');
  const [projectId, setProjectId] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');

  const { data, isLoading } = useGetSprintsQuery();
  const { data: projectsData } = useGetProjectsQuery();
  const [createSprint, { isLoading: isCreating }] = useCreateSprintMutation();
  const [deleteSprint] = useDeleteSprintMutation();
  const [completeSprint] = useCompleteSprintMutation();

  const sprints = data?.data || [];
  const projects = projectsData?.data || [];

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await createSprint({
        name, goal, project: projectId as any, startDate, endDate,
      } as any).unwrap();
      setName(''); setGoal(''); setProjectId(''); setStartDate(''); setEndDate('');
      setShowCreate(false);
    } catch { /* */ }
  };

  const handleDelete = async (id: string) => {
    try { await deleteSprint(id).unwrap(); setConfirmDelete(null); } catch { /* */ }
  };

  const handleComplete = async (id: string) => {
    try { await completeSprint(id).unwrap(); } catch { /* */ }
  };

  const getStatusStyle = (status: string) => STATUS_STYLES[status] || 'bg-gray-100 text-gray-600';

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Sprints</h1>
          <p className="text-gray-500 mt-1">Plan and track sprint cycles</p>
        </div>
        <button onClick={() => setShowCreate(true)} className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700">
          <Plus className="h-5 w-5" /> New Sprint
        </button>
      </div>

      <Modal isOpen={showCreate} onClose={() => setShowCreate(false)} title="Create Sprint">
        <form onSubmit={handleCreate} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Sprint Name</label>
            <input type="text" required value={name} onChange={e => setName(e.target.value)} className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500" placeholder="Sprint 1" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Goal</label>
            <textarea value={goal} onChange={e => setGoal(e.target.value)} rows={2} className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500" placeholder="Sprint goal" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Project</label>
            <select required value={projectId} onChange={e => setProjectId(e.target.value)} className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500">
              <option value="">Select project</option>
              {projects.map((p: any) => <option key={p._id} value={p._id}>{p.name}</option>)}
            </select>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Start Date</label>
              <input type="date" required value={startDate} onChange={e => setStartDate(e.target.value)} className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">End Date</label>
              <input type="date" required value={endDate} onChange={e => setEndDate(e.target.value)} className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500" />
            </div>
          </div>
          <button type="submit" disabled={isCreating} className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50">
            {isCreating ? 'Creating...' : 'Create Sprint'}
          </button>
        </form>
      </Modal>

      {isLoading ? (
        <div className="text-center py-12 text-gray-500">Loading sprints...</div>
      ) : sprints.length === 0 ? (
        <div className="text-center py-12">
          <p className="text-gray-500">No sprints found</p>
          <button onClick={() => setShowCreate(true)} className="mt-4 text-blue-600 hover:text-blue-700">Create your first sprint</button>
        </div>
      ) : (
        <div className="space-y-3">
          {sprints.map((sprint: any) => (
            <div key={sprint._id} className="bg-white rounded-xl border border-gray-100 shadow-sm">
              <div className="p-4 flex items-center justify-between">
                <div className="flex items-center gap-3 flex-1">
                  <button onClick={() => setExpandedId(expandedId === sprint._id ? null : sprint._id)} className="text-gray-400">
                    {expandedId === sprint._id ? <ChevronDown className="h-5 w-5" /> : <ChevronRight className="h-5 w-5" />}
                  </button>
                  <div>
                    <h3 className="font-semibold text-gray-900">{sprint.name}</h3>
                    <p className="text-sm text-gray-500">{sprint.project?.name}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <span className={`text-xs px-2 py-1 rounded ${getStatusStyle(sprint.status)}`}>{sprint.status}</span>
                  {sprint.startDate && (
                    <span className="text-xs text-gray-400">
                      {new Date(sprint.startDate).toLocaleDateString()} - {new Date(sprint.endDate).toLocaleDateString()}
                    </span>
                  )}
                  {sprint.status === 'active' && (
                    <button onClick={() => handleComplete(sprint._id)} className="flex items-center gap-1 px-3 py-1.5 text-xs bg-green-50 text-green-600 rounded-lg hover:bg-green-100">
                      <CheckCircle className="h-3.5 w-3.5" /> Complete
                    </button>
                  )}
                  {sprint.status === 'planning' && (
                    <button onClick={() => setConfirmDelete(sprint._id)} className="flex items-center gap-1 px-3 py-1.5 text-xs bg-red-50 text-red-600 rounded-lg hover:bg-red-100">
                      <Trash2 className="h-3.5 w-3.5" /> Delete
                    </button>
                  )}
                </div>
              </div>
              {sprint.goal && (
                <div className="px-4 pb-3">
                  <p className="text-sm text-gray-600 italic">{sprint.goal}</p>
                </div>
              )}
              {expandedId === sprint._id && <SprintTasks sprintId={sprint._id} />}
            </div>
          ))}
        </div>
      )}

      <Modal isOpen={!!confirmDelete} onClose={() => setConfirmDelete(null)} title="Confirm Delete">
        <p className="text-gray-600 mb-4">Are you sure you want to delete this sprint? This action cannot be undone.</p>
        <div className="flex gap-3 justify-end">
          <button onClick={() => setConfirmDelete(null)} className="px-4 py-2 text-gray-600 bg-gray-100 rounded-lg hover:bg-gray-200">Cancel</button>
          <button onClick={() => handleDelete(confirmDelete!)} className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700">Delete</button>
        </div>
      </Modal>
    </div>
  );
}

function SprintTasks({ sprintId }: { sprintId: string }) {
  const { data: tasksData, isLoading: tasksLoading } = useGetSprintTasksQuery(sprintId);
  const tasks = tasksData?.data || [];

  if (tasksLoading) return <div className="px-4 pb-4 text-sm text-gray-400">Loading tasks...</div>;

  return (
    <div className="border-t px-4 py-3">
      <h4 className="text-sm font-medium text-gray-600 mb-2">Tasks ({tasks.length})</h4>
      {tasks.length === 0 ? (
        <p className="text-sm text-gray-400">No tasks in this sprint</p>
      ) : (
        <div className="space-y-1.5">
          {tasks.map((task: any) => (
            <div key={task._id} className="flex items-center justify-between py-1.5 px-3 bg-gray-50 rounded-lg">
              <span className="text-sm text-gray-800">{task.title}</span>
              <span className={`text-xs px-1.5 py-0.5 rounded ${
                task.priority === 'critical' ? 'bg-red-100 text-red-700' :
                task.priority === 'high' ? 'bg-orange-100 text-orange-700' :
                task.priority === 'medium' ? 'bg-blue-100 text-blue-700' :
                'bg-gray-100 text-gray-600'
              }`}>{task.priority}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
