import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useGetNotesQuery, useCreateNoteMutation, useUpdateNoteMutation, useDeleteNoteMutation } from './notesApi';
import { StickyNote, Plus, Pin, Trash2 } from 'lucide-react';
import { formatRelativeTime } from '@/lib/utils';

export function NotesPage() {
  const [showCreate, setShowCreate] = useState(false);
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [category, setCategory] = useState('');
  const [search, setSearch] = useState('');

  const { data, isLoading } = useGetNotesQuery(search ? { search } : undefined);
  const [createNote, { isLoading: isCreating }] = useCreateNoteMutation();
  const [updateNote] = useUpdateNoteMutation();
  const [deleteNote] = useDeleteNoteMutation();

  const notes = data?.data || [];

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await createNote({ title, content, category: category || undefined } as any).unwrap();
      setTitle('');
      setContent('');
      setCategory('');
      setShowCreate(false);
    } catch {
      // handle error
    }
  };

  const handleTogglePin = async (note: any) => {
    try {
      await updateNote({ id: note._id, data: { isPinned: !note.isPinned } as any }).unwrap();
    } catch {
      // handle error
    }
  };

  const handleDelete = async (id: string) => {
    try { await deleteNote(id).unwrap(); } catch { /* */ }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Notes</h1>
          <p className="text-gray-500 mt-1">Personal notes and ideas</p>
        </div>
        <button
          onClick={() => setShowCreate(!showCreate)}
          className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
        >
          <Plus className="h-5 w-5" />
          New Note
        </button>
      </div>

      <input
        type="text"
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        placeholder="Search notes..."
        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
      />

      {showCreate && (
        <form onSubmit={handleCreate} className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
          <div className="space-y-4">
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Note title"
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 text-lg font-medium"
            />
            <textarea
              required
              value={content}
              onChange={(e) => setContent(e.target.value)}
              rows={6}
              placeholder="Write your note..."
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            <input
              type="text"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              placeholder="Category (optional)"
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            <button
              type="submit"
              disabled={isCreating}
              className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50"
            >
              {isCreating ? 'Creating...' : 'Create Note'}
            </button>
          </div>
        </form>
      )}

      {isLoading ? (
        <div className="text-center py-12 text-gray-500">Loading notes...</div>
      ) : notes.length === 0 ? (
        <div className="text-center py-12">
          <StickyNote className="h-12 w-12 text-gray-300 mx-auto mb-4" />
          <p className="text-gray-500">No notes yet</p>
          <button onClick={() => setShowCreate(true)} className="mt-4 text-blue-600 hover:text-blue-700">
            Create your first note
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {notes.map((note: any) => (
            <div
              key={note._id}
              className={`bg-white rounded-xl p-4 shadow-sm border border-gray-100 hover:shadow-md transition-shadow ${
                note.color ? `border-l-4` : ''
              }`}
              style={note.color ? { borderLeftColor: note.color } : {}}
            >
              <div className="flex items-start justify-between mb-2">
                <Link to={`/notes/${note._id}`} className="flex-1">
                  <h3 className="font-semibold text-gray-900 hover:text-blue-600">{note.title}</h3>
                </Link>
                <div className="flex items-center gap-1 ml-2">
                  <button
                    onClick={(e) => { e.preventDefault(); handleTogglePin(note); }}
                    className={`p-1 rounded ${note.isPinned ? 'text-blue-600' : 'text-gray-300 hover:text-gray-500'}`}
                  >
                    <Pin className="h-4 w-4" />
                  </button>
                  <button
                    onClick={(e) => { e.preventDefault(); handleDelete(note._id); }}
                    className="p-1 text-gray-300 hover:text-red-500 rounded"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
              <Link to={`/notes/${note._id}`}>
                <p className="text-sm text-gray-600 line-clamp-3 mb-3">{note.content}</p>
              </Link>
              <div className="flex items-center justify-between text-xs text-gray-400">
                <span>{note.category || 'Uncategorized'}</span>
                <span>{formatRelativeTime(note.updatedAt)}</span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
