import { useState } from 'react';
import { useGetArticlesQuery, useCreateArticleMutation } from './knowledgeBaseApi';
import { BookOpen, Plus, Search } from 'lucide-react';
import { formatDate } from '@/lib/utils';
import { useAppSelector } from '@/hooks/useAppDispatch';

export function KnowledgeBasePage() {
  const [showCreate, setShowCreate] = useState(false);
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [category, setCategory] = useState('');
  const [visibility, setVisibility] = useState<'public' | 'team' | 'private'>('team');
  const [search, setSearch] = useState('');
  const user = useAppSelector((s) => s.auth.user);

  const { data, isLoading } = useGetArticlesQuery(search ? { search } : undefined);
  const [createArticle, { isLoading: isCreating }] = useCreateArticleMutation();

  const articles = data?.data || [];

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await createArticle({
        title,
        content,
        category: category || undefined,
        visibility,
      } as any).unwrap();
      setTitle('');
      setContent('');
      setCategory('');
      setVisibility('team');
      setShowCreate(false);
    } catch {
      // handle error
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Knowledge Base</h1>
          <p className="text-gray-500 mt-1">Internal wiki, SOPs, and documentation</p>
        </div>
        <button
          onClick={() => setShowCreate(!showCreate)}
          className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
        >
          <Plus className="h-5 w-5" />
          New Article
        </button>
      </div>

      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search knowledge base..."
          className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
      </div>

      {showCreate && (
        <form onSubmit={handleCreate} className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
          <h2 className="text-lg font-semibold mb-4">Create Article</h2>
          <div className="space-y-4">
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Article title"
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            <textarea
              required
              value={content}
              onChange={(e) => setContent(e.target.value)}
              rows={8}
              placeholder="Write your article content..."
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Category</label>
                <input
                  type="text"
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  placeholder="e.g., SOP, Guide"
                  className="w-full px-3 py-2 border border-gray-300 rounded-md"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Visibility</label>
                <select
                  value={visibility}
                  onChange={(e) => setVisibility(e.target.value as any)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md"
                >
                  <option value="public">Public</option>
                  <option value="team">Team</option>
                  <option value="private">Private</option>
                </select>
              </div>
            </div>
            <button
              type="submit"
              disabled={isCreating}
              className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50"
            >
              {isCreating ? 'Creating...' : 'Create Article'}
            </button>
          </div>
        </form>
      )}

      {isLoading ? (
        <div className="text-center py-12 text-gray-500">Loading articles...</div>
      ) : articles.length === 0 ? (
        <div className="text-center py-12">
          <BookOpen className="h-12 w-12 text-gray-300 mx-auto mb-4" />
          <p className="text-gray-500">No articles yet</p>
          <button onClick={() => setShowCreate(true)} className="mt-4 text-blue-600 hover:text-blue-700">
            Create your first article
          </button>
        </div>
      ) : (
        <div className="space-y-3">
          {articles.map((article: any) => (
            <div key={article._id} className="bg-white rounded-xl p-5 shadow-sm border border-gray-100 hover:shadow-md transition-shadow">
              <div className="flex items-start justify-between mb-2">
                <div>
                  <h3 className="font-semibold text-gray-900">{article.title}</h3>
                  {article.excerpt && (
                    <p className="text-sm text-gray-500 mt-1">{article.excerpt}</p>
                  )}
                </div>
                <div className="flex items-center gap-2">
                  <span className={`text-xs px-2 py-1 rounded ${
                    article.visibility === 'public' ? 'bg-green-100 text-green-700' :
                    article.visibility === 'team' ? 'bg-blue-100 text-blue-700' :
                    'bg-gray-100 text-gray-600'
                  }`}>
                    {article.visibility}
                  </span>
                  <span className={`text-xs px-2 py-1 rounded ${
                    article.status === 'published' ? 'bg-green-100 text-green-700' :
                    'bg-gray-100 text-gray-600'
                  }`}>
                    {article.status}
                  </span>
                </div>
              </div>
              <div className="flex items-center gap-3 text-xs text-gray-400">
                {article.category && <span>{article.category}</span>}
                <span>v{article.version}</span>
                <span>{formatDate(article.updatedAt)}</span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
