import { useState } from 'react';
import { useGetWorkflowsQuery, useCreateWorkflowMutation, useUpdateWorkflowMutation, useDeleteWorkflowMutation, type WorkflowTransition } from './workflowsApi';
import { useGetProjectsQuery } from '@/features/projects/projectsApi';
import Modal from '@/components/ui/Modal';
import { Plus, ChevronDown, ChevronRight, Settings, Trash2 } from 'lucide-react';

const STATUS_OPTIONS = ['backlog', 'ready', 'in_progress', 'review', 'blocked', 'completed', 'archived'];

export function WorkflowsPage() {
  const [showCreate, setShowCreate] = useState(false);
  const [editId, setEditId] = useState<string | null>(null);
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [confirmDelete, setConfirmDelete] = useState<string | null>(null);

  const { data, isLoading } = useGetWorkflowsQuery();
  const { data: projectsData } = useGetProjectsQuery();
  const [createWorkflow, { isLoading: isCreating }] = useCreateWorkflowMutation();
  const [updateWorkflow] = useUpdateWorkflowMutation();
  const [deleteWorkflow] = useDeleteWorkflowMutation();

  const workflows = data?.data || [];
  const projects = projectsData?.data || [];

  const editingWorkflow = editId ? workflows.find((w: any) => w._id === editId) : null;

  const handleDelete = async (id: string) => {
    try { await deleteWorkflow(id).unwrap(); setConfirmDelete(null); } catch { /* */ }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Workflows</h1>
          <p className="text-gray-500 mt-1">Define task status transitions</p>
        </div>
        <button onClick={() => { setEditId(null); setShowCreate(true); }} className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700">
          <Plus className="h-5 w-5" /> New Workflow
        </button>
      </div>

      <Modal isOpen={showCreate} onClose={() => setShowCreate(false)} title={editingWorkflow ? 'Edit Workflow' : 'Create Workflow'}>
        <WorkflowForm
          initial={editingWorkflow}
          projects={projects}
          onSave={async (data) => {
            try {
              if (editingWorkflow) {
                await updateWorkflow({ id: editingWorkflow._id, data: data as any }).unwrap();
              } else {
                await createWorkflow(data as any).unwrap();
              }
              setShowCreate(false);
              setEditId(null);
            } catch { /* */ }
          }}
          isSaving={isCreating}
        />
      </Modal>

      {isLoading ? (
        <div className="text-center py-12 text-gray-500">Loading workflows...</div>
      ) : workflows.length === 0 ? (
        <div className="text-center py-12">
          <p className="text-gray-500">No workflows found</p>
          <button onClick={() => { setEditId(null); setShowCreate(true); }} className="mt-4 text-blue-600 hover:text-blue-700">Create your first workflow</button>
        </div>
      ) : (
        <div className="space-y-3">
          {workflows.map((wf: any) => (
            <div key={wf._id} className="bg-white rounded-xl border border-gray-100 shadow-sm">
              <div className="p-4 flex items-center justify-between">
                <div className="flex items-center gap-3 flex-1">
                  <button onClick={() => setExpandedId(expandedId === wf._id ? null : wf._id)} className="text-gray-400">
                    {expandedId === wf._id ? <ChevronDown className="h-5 w-5" /> : <ChevronRight className="h-5 w-5" />}
                  </button>
                  <div>
                    <h3 className="font-semibold text-gray-900">{wf.name}</h3>
                    <p className="text-sm text-gray-500">{wf.project?.name || 'Global'}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <span className={`text-xs px-2 py-1 rounded ${wf.isActive ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'}`}>
                    {wf.isActive ? 'Active' : 'Inactive'}
                  </span>
                  <span className="text-xs text-gray-400">{wf.transitions?.length || 0} transitions</span>
                  <button onClick={() => { setEditId(wf._id); setShowCreate(true); }} className="flex items-center gap-1 px-3 py-1.5 text-xs bg-gray-50 text-gray-600 rounded-lg hover:bg-gray-100">
                    <Settings className="h-3.5 w-3.5" /> Edit
                  </button>
                  <button onClick={() => setConfirmDelete(wf._id)} className="flex items-center gap-1 px-3 py-1.5 text-xs bg-red-50 text-red-600 rounded-lg hover:bg-red-100">
                    <Trash2 className="h-3.5 w-3.5" /> Delete
                  </button>
                </div>
              </div>
              {expandedId === wf._id && (
                <div className="border-t px-4 py-3">
                  {wf.description && <p className="text-sm text-gray-600 mb-3">{wf.description}</p>}
                  <h4 className="text-sm font-medium text-gray-600 mb-2">Transitions</h4>
                  {(wf.transitions || []).length === 0 ? (
                    <p className="text-sm text-gray-400">No transitions defined</p>
                  ) : (
                    <table className="w-full text-sm">
                      <thead>
                        <tr className="text-left text-gray-500 border-b">
                          <th className="pb-2 pr-4">From</th>
                          <th className="pb-2 pr-4">To</th>
                          <th className="pb-2">Transition Name</th>
                        </tr>
                      </thead>
                      <tbody>
                        {wf.transitions.map((t: WorkflowTransition, i: number) => (
                          <tr key={i} className="border-b border-gray-50">
                            <td className="py-2 pr-4 capitalize text-gray-700">{t.from.replace(/_/g, ' ')}</td>
                            <td className="py-2 pr-4 capitalize text-gray-700">{t.to.replace(/_/g, ' ')}</td>
                            <td className="py-2 text-gray-600">{t.name}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  )}
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      <Modal isOpen={!!confirmDelete} onClose={() => setConfirmDelete(null)} title="Confirm Delete">
        <p className="text-gray-600 mb-4">Are you sure you want to delete this workflow? This action cannot be undone.</p>
        <div className="flex gap-3 justify-end">
          <button onClick={() => setConfirmDelete(null)} className="px-4 py-2 text-gray-600 bg-gray-100 rounded-lg hover:bg-gray-200">Cancel</button>
          <button onClick={() => handleDelete(confirmDelete!)} className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700">Delete</button>
        </div>
      </Modal>
    </div>
  );
}

function WorkflowForm({ initial, projects, onSave, isSaving }: {
  initial: any | null;
  projects: any[];
  onSave: (data: any) => Promise<void>;
  isSaving: boolean;
}) {
  const [name, setName] = useState(initial?.name || '');
  const [description, setDescription] = useState(initial?.description || '');
  const [projectId, setProjectId] = useState(initial?.project?._id || '');
  const [isActive, setIsActive] = useState(initial?.isActive ?? true);
  const [transitions, setTransitions] = useState<WorkflowTransition[]>(initial?.transitions || []);

  const addTransition = () => {
    setTransitions([...transitions, { from: 'backlog', to: 'ready', name: '' }]);
  };

  const removeTransition = (index: number) => {
    setTransitions(transitions.filter((_, i) => i !== index));
  };

  const updateTransition = (index: number, field: keyof WorkflowTransition, value: string) => {
    const updated = [...transitions];
    updated[index] = { ...updated[index], [field]: value };
    setTransitions(updated);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await onSave({
      name, description, project: projectId || undefined, isActive,
      transitions: transitions.filter(t => t.name.trim()),
    });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">Workflow Name</label>
        <input type="text" required value={name} onChange={e => setName(e.target.value)} className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500" placeholder="e.g. Standard Workflow" />
      </div>
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
        <textarea value={description} onChange={e => setDescription(e.target.value)} rows={2} className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500" placeholder="Optional description" />
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Project</label>
          <select value={projectId} onChange={e => setProjectId(e.target.value)} className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500">
            <option value="">Global (all projects)</option>
            {projects.map((p: any) => <option key={p._id} value={p._id}>{p.name}</option>)}
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Active</label>
          <select value={isActive ? 'true' : 'false'} onChange={e => setIsActive(e.target.value === 'true')} className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500">
            <option value="true">Active</option>
            <option value="false">Inactive</option>
          </select>
        </div>
      </div>
      <div>
        <div className="flex items-center justify-between mb-2">
          <label className="block text-sm font-medium text-gray-700">Transitions</label>
          <button type="button" onClick={addTransition} className="text-xs text-blue-600 hover:text-blue-700">+ Add Transition</button>
        </div>
        <div className="space-y-2">
          {transitions.map((t, i) => (
            <div key={i} className="flex gap-2 items-center">
              <select value={t.from} onChange={e => updateTransition(i, 'from', e.target.value)} className="flex-1 px-2 py-1.5 border border-gray-300 rounded text-sm focus:outline-none focus:ring-2 focus:ring-blue-500">
                {STATUS_OPTIONS.map(s => <option key={s} value={s}>{s.replace(/_/g, ' ')}</option>)}
              </select>
              <span className="text-gray-400 text-sm">→</span>
              <select value={t.to} onChange={e => updateTransition(i, 'to', e.target.value)} className="flex-1 px-2 py-1.5 border border-gray-300 rounded text-sm focus:outline-none focus:ring-2 focus:ring-blue-500">
                {STATUS_OPTIONS.map(s => <option key={s} value={s}>{s.replace(/_/g, ' ')}</option>)}
              </select>
              <input type="text" value={t.name} onChange={e => updateTransition(i, 'name', e.target.value)} placeholder="Name" className="flex-[2] px-2 py-1.5 border border-gray-300 rounded text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
              <button type="button" onClick={() => removeTransition(i)} className="text-red-400 hover:text-red-600 text-lg leading-none">&times;</button>
            </div>
          ))}
          {transitions.length === 0 && <p className="text-xs text-gray-400">No transitions yet. Click "+ Add Transition" to add one.</p>}
        </div>
      </div>
      <button type="submit" disabled={isSaving} className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50">
        {isSaving ? 'Saving...' : initial ? 'Update Workflow' : 'Create Workflow'}
      </button>
    </form>
  );
}
