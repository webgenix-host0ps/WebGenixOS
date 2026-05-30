import { useState } from 'react';
import { useGetWebhooksQuery, useCreateWebhookMutation, useDeleteWebhookMutation, useToggleWebhookMutation } from './webhooksApi';
import { useGetProjectsQuery } from '@/features/projects/projectsApi';
import Modal from '@/components/ui/Modal';
import { Plus, Trash2, ToggleLeft, ToggleRight, Clock } from 'lucide-react';

const AVAILABLE_EVENTS = [
  'task.created', 'task.updated', 'task.deleted', 'task.status_changed',
  'project.created', 'project.updated', 'project.deleted',
  'sprint.created', 'sprint.completed',
  'comment.created',
];

export function WebhooksPage() {
  const [showCreate, setShowCreate] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState<string | null>(null);

  const { data, isLoading } = useGetWebhooksQuery();
  const { data: projectsData } = useGetProjectsQuery();
  const [createWebhook, { isLoading: isCreating }] = useCreateWebhookMutation();
  const [deleteWebhook] = useDeleteWebhookMutation();
  const [toggleWebhook] = useToggleWebhookMutation();

  const webhooks = data?.data || [];
  const projects = projectsData?.data || [];

  const handleDelete = async (id: string) => {
    try { await deleteWebhook(id).unwrap(); setConfirmDelete(null); } catch { /* */ }
  };

  const handleToggle = async (id: string) => {
    try { await toggleWebhook(id).unwrap(); } catch { /* */ }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Webhooks</h1>
          <p className="text-gray-500 mt-1">Manage outgoing webhook integrations</p>
        </div>
        <button onClick={() => setShowCreate(true)} className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700">
          <Plus className="h-5 w-5" /> New Webhook
        </button>
      </div>

      <Modal isOpen={showCreate} onClose={() => setShowCreate(false)} title="Create Webhook">
        <WebhookForm projects={projects} onSave={async (data) => {
          try { await createWebhook(data as any).unwrap(); setShowCreate(false); } catch { /* */ }
        }} isSaving={isCreating} />
      </Modal>

      {isLoading ? (
        <div className="text-center py-12 text-gray-500">Loading webhooks...</div>
      ) : webhooks.length === 0 ? (
        <div className="text-center py-12">
          <p className="text-gray-500">No webhooks configured</p>
          <button onClick={() => setShowCreate(true)} className="mt-4 text-blue-600 hover:text-blue-700">Create your first webhook</button>
        </div>
      ) : (
        <div className="space-y-3">
          {webhooks.map((wh: any) => (
            <div key={wh._id} className="bg-white rounded-xl border border-gray-100 shadow-sm p-4">
              <div className="flex items-center justify-between">
                <div className="flex-1">
                  <div className="flex items-center gap-3">
                    <h3 className="font-semibold text-gray-900">{wh.name}</h3>
                    <span className={`text-xs px-2 py-0.5 rounded ${wh.isActive ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'}`}>
                      {wh.isActive ? 'Active' : 'Inactive'}
                    </span>
                  </div>
                  <p className="text-sm text-gray-500 font-mono mt-0.5">{wh.url}</p>
                </div>
                <div className="flex items-center gap-3">
                  <button onClick={() => handleToggle(wh._id)} className="text-gray-400 hover:text-gray-600">
                    {wh.isActive ? <ToggleRight className="h-5 w-5 text-green-500" /> : <ToggleLeft className="h-5 w-5" />}
                  </button>
                  <button onClick={() => setConfirmDelete(wh._id)} className="text-red-400 hover:text-red-600">
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
              <div className="mt-3 flex flex-wrap gap-1.5">
                {(wh.events || []).map((ev: string) => (
                  <span key={ev} className="text-xs px-2 py-0.5 bg-gray-100 text-gray-600 rounded">{ev}</span>
                ))}
              </div>
              {wh.lastTriggeredAt && (
                <div className="mt-2 flex items-center gap-1 text-xs text-gray-400">
                  <Clock className="h-3 w-3" />
                  Last triggered: {new Date(wh.lastTriggeredAt).toLocaleString()}
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      <Modal isOpen={!!confirmDelete} onClose={() => setConfirmDelete(null)} title="Confirm Delete">
        <p className="text-gray-600 mb-4">Are you sure you want to delete this webhook? This action cannot be undone.</p>
        <div className="flex gap-3 justify-end">
          <button onClick={() => setConfirmDelete(null)} className="px-4 py-2 text-gray-600 bg-gray-100 rounded-lg hover:bg-gray-200">Cancel</button>
          <button onClick={() => handleDelete(confirmDelete!)} className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700">Delete</button>
        </div>
      </Modal>
    </div>
  );
}

function WebhookForm({ projects, onSave, isSaving }: {
  projects: any[];
  onSave: (data: any) => Promise<void>;
  isSaving: boolean;
}) {
  const [name, setName] = useState('');
  const [url, setUrl] = useState('');
  const [projectId, setProjectId] = useState('');
  const [selectedEvents, setSelectedEvents] = useState<string[]>([]);

  const toggleEvent = (event: string) => {
    setSelectedEvents(prev =>
      prev.includes(event) ? prev.filter(e => e !== event) : [...prev, event]
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!url.startsWith('http://') && !url.startsWith('https://')) return;
    await onSave({
      name, url, project: projectId || undefined,
      events: selectedEvents, isActive: true,
    });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">Webhook Name</label>
        <input type="text" required value={name} onChange={e => setName(e.target.value)} className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500" placeholder="e.g. Slack Notifier" />
      </div>
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">Payload URL</label>
        <input type="url" required value={url} onChange={e => setUrl(e.target.value)} className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500" placeholder="https://hooks.example.com/payload" />
      </div>
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">Project (optional)</label>
        <select value={projectId} onChange={e => setProjectId(e.target.value)} className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500">
          <option value="">All projects</option>
          {projects.map((p: any) => <option key={p._id} value={p._id}>{p.name}</option>)}
        </select>
      </div>
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">Events</label>
        <div className="grid grid-cols-2 gap-2 max-h-48 overflow-y-auto">
          {AVAILABLE_EVENTS.map(event => (
            <label key={event} className="flex items-center gap-2 text-sm cursor-pointer">
              <input
                type="checkbox"
                checked={selectedEvents.includes(event)}
                onChange={() => toggleEvent(event)}
                className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
              />
              {event}
            </label>
          ))}
        </div>
      </div>
      <button type="submit" disabled={isSaving || selectedEvents.length === 0} className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50">
        {isSaving ? 'Creating...' : 'Create Webhook'}
      </button>
    </form>
  );
}
