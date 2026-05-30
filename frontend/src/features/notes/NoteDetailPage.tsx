import { useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import {
  useGetNoteByIdQuery,
  useUpdateNoteMutation,
  useDeleteNoteMutation,
} from './notesApi';
import { ArrowLeft, Save, Trash2 } from 'lucide-react';

export function NoteDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { data, isLoading } = useGetNoteByIdQuery(id!);
  const [updateNote, { isLoading: isSaving }] = useUpdateNoteMutation();
  const [deleteNote] = useDeleteNoteMutation();

  const note = data?.data;
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [category, setCategory] = useState('');
  const [initialized, setInitialized] = useState(false);

  if (note && !initialized) {
    setTitle(note.title || '');
    setContent(note.content || '');
    setCategory(note.category || '');
    setInitialized(true);
  }

  const handleSave = async () => {
    try {
      await updateNote({ id: id!, data: { title, content, category: category || undefined } as any }).unwrap();
    } catch { /* */ }
  };

  const handleDelete = async () => {
    try {
      await deleteNote(id!).unwrap();
      navigate('/notes');
    } catch { /* */ }
  };

  if (isLoading) return <div className="text-center py-12 text-gray-500">Loading note...</div>;
  if (!note) return <div className="text-center py-12 text-gray-500">Note not found</div>;

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <Link to="/notes" className="flex items-center gap-2 text-gray-400 hover:text-gray-600">
          <ArrowLeft className="h-5 w-5" /> Back to Notes
        </Link>
        <div className="flex items-center gap-2">
          <button
            onClick={handleSave}
            disabled={isSaving}
            className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50"
          >
            <Save className="h-4 w-4" /> {isSaving ? 'Saving...' : 'Save'}
          </button>
          <button
            onClick={handleDelete}
            className="flex items-center gap-2 px-4 py-2 text-red-600 hover:bg-red-50 rounded-lg"
          >
            <Trash2 className="h-4 w-4" /> Delete
          </button>
        </div>
      </div>

      <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100 space-y-4">
        <input
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Note title"
          className="w-full text-2xl font-bold text-gray-900 border-none outline-none focus:ring-0 p-0"
        />
        <textarea
          value={content}
          onChange={(e) => setContent(e.target.value)}
          rows={16}
          placeholder="Write your note..."
          className="w-full text-gray-700 border-none outline-none focus:ring-0 p-0 resize-y min-h-[300px]"
        />
        <input
          type="text"
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          placeholder="Category (optional)"
          className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm"
        />
      </div>
    </div>
  );
}
