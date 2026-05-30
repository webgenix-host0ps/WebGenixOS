import { Bell } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useGetUnreadCountQuery } from '@/features/notifications/notificationsApi';
import { useAppSelector } from '@/hooks/useAppDispatch';

export function Header() {
  const isAuthenticated = useAppSelector((s) => s.auth.isAuthenticated);
  const { data: unreadData } = useGetUnreadCountQuery(undefined, {
    skip: !isAuthenticated,
    pollingInterval: 30000,
  });

  const unreadCount = unreadData?.data?.unreadCount ?? 0;

  return (
    <header className="h-16 bg-white border-b border-gray-200 flex items-center justify-between px-6">
      <div>
        <h2 className="text-lg font-semibold text-gray-900">
          Welcome back
        </h2>
      </div>
      <div className="flex items-center gap-4">
        <Link
          to="/notifications"
          className="relative p-2 text-gray-400 hover:text-gray-600 transition-colors"
        >
          <Bell className="h-6 w-6" />
          {unreadCount > 0 && (
            <span className="absolute -top-0.5 -right-0.5 h-5 w-5 rounded-full bg-red-500 text-white text-xs flex items-center justify-center font-medium">
              {unreadCount > 99 ? '99+' : unreadCount}
            </span>
          )}
        </Link>
      </div>
    </header>
  );
}
