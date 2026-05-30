import { useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import {
  useGetTaskByIdQuery,
  useUpdateTaskStatusMutation,
  useClaimTaskMutation,
  useUnassignSelfMutation,
  useAddTaskCommentMutation,
  useWatchTaskMutation,
} from './tasksApi';
import { formatDateTime, formatRelativeTime } from '@/lib/utils';
import { ArrowLeft, MessageCircle, Eye, UserCheck, UserX } from 'lucide-react';
import { useAppSelector } from '@/hooks/useAppDispatch';

export function TaskDetailPage() {
  const { id } = useParams<{ id: string }>();
  const { data: taskData, isLoading } = useGetTaskByIdQuery(id!);
  const [updateStatus] = useUpdateTaskStatusMutation();
  const [claimTask] = useClaimTaskMutation();
  const [unassignSelf] = useUnassignSelfMutation();
  const [addComment] = useAddTaskCommentMutation();
  const [watchTask] = useWatchTaskMutation();
  const [comment, setComment] = useState('');
  const currentUser = useAppSelector((s) => s.auth.user);

  const task = taskData?.data;
  const isAssignedToMe = task?.assignees?.some((a: any) => a._id === currentUser?.id);

  const handleStatusChange = async (status: string) => {
    try { await updateStatus({ id: id!, status }).unwrap(); } catch { /* */ }
  };

  const handleClaim = async () => {
    try { await claimTask(id!).unwrap(); } catch { /* */ }
  };

  const handleUnassign = async () => {
    try { await unassignSelf(id!).unwrap(); } catch { /* */ }
  };

  const handleWatch = async () => {
    try { await watchTask(id!).unwrap(); } catch { /* */ }
  };

  const handleAddComment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!comment.trim()) return;
    try {
      await addComment({ id: id!, content: comment }).unwrap();
      setComment('');
    } catch { /* */ }
  };

  if (isLoading) return <div className="text-center py-12 text-gray-500">Loading...</div>;
  if (!task) return <div className="text-center py-12 text-gray-500">Task not found</div>;

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Link to="/tasks" className="text-gray-400 hover:text-gray-600">
          <ArrowLeft className="h-5 w-5" />
        </Link>
        <div className="flex-1">
          <div className="flex items-center gap-3">
            <h1 className="text-2xl font-bold text-gray-900">{task.title}</h1>
            <span className={`text-xs px-2 py-1 rounded ${
              task.priority === 'critical' ? 'bg-red-100 text-red-700' :
              task.priority === 'high' ? 'bg-orange-100 text-orange-700' :
              task.priority === 'medium' ? 'bg-blue-100 text-blue-700' :
              'bg-gray-100 text-gray-600'
            }`}>
              {task.priority}
            </span>
          </div>
        </div>
        {isAssignedToMe ? (
          <button onClick={handleUnassign} className="flex items-center gap-2 px-3 py-2 text-sm bg-orange-50 text-orange-600 rounded-lg hover:bg-orange-100">
            <UserX className="h-4 w-4" /> Unassign
          </button>
        ) : (
          <button onClick={handleClaim} className="flex items-center gap-2 px-3 py-2 text-sm bg-blue-50 text-blue-600 rounded-lg hover:bg-blue-100">
            <UserCheck className="h-4 w-4" /> Claim
          </button>
        )}
        <button onClick={handleWatch} className="flex items-center gap-2 px-3 py-2 text-sm bg-gray-50 text-gray-600 rounded-lg hover:bg-gray-100">
          <Eye className="h-4 w-4" /> Watch
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          {task.description && (
            <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
              <h2 className="text-lg font-semibold mb-3">Description</h2>
              <p className="text-gray-600 whitespace-pre-wrap">{task.description}</p>
            </div>
          )}

          <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
            <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
              <MessageCircle className="h-5 w-5" /> Comments
            </h2>
            <form onSubmit={handleAddComment} className="mb-4">
              <textarea
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                placeholder="Add a comment..."
                rows={3}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
              <button
                type="submit"
                disabled={!comment.trim()}
                className="mt-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 text-sm"
              >
                Add Comment
              </button>
            </form>
            <div className="space-y-3">
              {(task.comments || []).slice().reverse().map((c: any) => (
                <div key={c._id} className="flex gap-3 p-3 bg-gray-50 rounded-lg">
                  <div className="h-8 w-8 rounded-full bg-blue-100 flex items-center justify-center flex-shrink-0">
                    <span className="text-xs font-medium text-blue-600">
                      {c.userId?.firstName?.charAt(0) || '?'}
                    </span>
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-medium">
                        {c.userId?.firstName} {c.userId?.lastName}
                      </span>
                      <span className="text-xs text-gray-400">{formatRelativeTime(c.createdAt)}</span>
                    </div>
                    <p className="text-sm text-gray-600 mt-1">{c.content}</p>
                  </div>
                </div>
              ))}
              {(!task.comments || task.comments.length === 0) && (
                <p className="text-gray-500 text-sm">No comments yet</p>
              )}
            </div>
          </div>
        </div>

        <div className="space-y-6">
          <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
            <h2 className="text-lg font-semibold mb-4">Details</h2>
            <div className="space-y-3 text-sm">
              <div>
                <label className="text-gray-500 block mb-1">Status</label>
                <select
                  value={task.status}
                  onChange={(e) => handleStatusChange(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm"
                >
                  <option value="backlog">Backlog</option>
                  <option value="ready">Ready</option>
                  <option value="in_progress">In Progress</option>
                  <option value="review">Review</option>
                  <option value="blocked">Blocked</option>
                  <option value="completed">Completed</option>
                </select>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">Project</span>
                <span className="font-medium">{(task.project as any)?.name || 'None'}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">Assignees</span>
                <span className="font-medium">{(task.assignees || []).length}</span>
              </div>
              {task.dueDate && (
                <div className="flex justify-between">
                  <span className="text-gray-500">Due Date</span>
                  <span className="font-medium">{formatDateTime(task.dueDate)}</span>
                </div>
              )}
              <div className="flex justify-between">
                <span className="text-gray-500">Created</span>
                <span className="font-medium">{formatRelativeTime(task.createdAt)}</span>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
            <h2 className="text-lg font-semibold mb-4">Assignees</h2>
            <div className="space-y-2">
              {(task.assignees || []).map((a: any, i: number) => (
                <div key={i} className="flex items-center gap-3 p-2">
                  <div className="h-8 w-8 rounded-full bg-blue-100 flex items-center justify-center">
                    <span className="text-xs font-medium text-blue-600">{a?.firstName?.charAt(0)}</span>
                  </div>
                  <span className="text-sm">{a?.firstName} {a?.lastName}</span>
                </div>
              ))}
              {(!task.assignees || task.assignees.length === 0) && (
                <p className="text-gray-500 text-sm">No assignees</p>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
