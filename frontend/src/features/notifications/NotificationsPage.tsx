import { useGetNotificationsQuery, useMarkAsReadMutation, useMarkAllAsReadMutation, useDeleteNotificationMutation } from './notificationsApi';
import { Bell, CheckCheck, Trash2 } from 'lucide-react';
import { formatRelativeTime } from '@/lib/utils';

export function NotificationsPage() {
  const { data, isLoading } = useGetNotificationsQuery();
  const [markAsRead] = useMarkAsReadMutation();
  const [markAllAsRead] = useMarkAllAsReadMutation();
  const [deleteNotification] = useDeleteNotificationMutation();

  const result = data?.data;
  const notifications = result?.notifications || [];
  const unreadCount = result?.unreadCount || 0;

  const handleMarkAsRead = async (id: string) => {
    try { await markAsRead(id).unwrap(); } catch { /* */ }
  };

  const handleMarkAllAsRead = async () => {
    try { await markAllAsRead().unwrap(); } catch { /* */ }
  };

  const handleDelete = async (id: string) => {
    try { await deleteNotification(id).unwrap(); } catch { /* */ }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Notifications</h1>
          <p className="text-gray-500 mt-1">
            {unreadCount > 0 ? `${unreadCount} unread notifications` : 'No unread notifications'}
          </p>
        </div>
        {unreadCount > 0 && (
          <button
            onClick={handleMarkAllAsRead}
            className="flex items-center gap-2 px-4 py-2 text-sm text-blue-600 hover:bg-blue-50 rounded-lg"
          >
            <CheckCheck className="h-4 w-4" />
            Mark all as read
          </button>
        )}
      </div>

      {isLoading ? (
        <div className="text-center py-12 text-gray-500">Loading notifications...</div>
      ) : notifications.length === 0 ? (
        <div className="text-center py-12">
          <Bell className="h-12 w-12 text-gray-300 mx-auto mb-4" />
          <p className="text-gray-500">No notifications yet</p>
        </div>
      ) : (
        <div className="space-y-2">
          {notifications.map((n: any) => (
            <div
              key={n._id}
              className={`flex items-start gap-4 p-4 rounded-xl border transition-colors ${
                n.isRead
                  ? 'bg-white border-gray-100'
                  : 'bg-blue-50 border-blue-100'
              }`}
            >
              <div className={`p-2 rounded-full ${n.isRead ? 'bg-gray-100' : 'bg-blue-100'}`}>
                <Bell className={`h-5 w-5 ${n.isRead ? 'text-gray-400' : 'text-blue-600'}`} />
              </div>
              <div className="flex-1 min-w-0">
                <p className={`text-sm ${n.isRead ? 'text-gray-600' : 'text-gray-900 font-medium'}`}>
                  {n.title}
                </p>
                <p className="text-xs text-gray-400 mt-1">{n.message}</p>
                <p className="text-xs text-gray-400 mt-1">{formatRelativeTime(n.createdAt)}</p>
              </div>
              <div className="flex items-center gap-1">
                {!n.isRead && (
                  <button
                    onClick={() => handleMarkAsRead(n._id)}
                    className="p-1 text-gray-400 hover:text-blue-600"
                    title="Mark as read"
                  >
                    <CheckCheck className="h-4 w-4" />
                  </button>
                )}
                <button
                  onClick={() => handleDelete(n._id)}
                  className="p-1 text-gray-400 hover:text-red-600"
                  title="Delete"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
