import { NavLink } from 'react-router-dom';
import { cn } from '@/lib/utils';
import {
  LayoutDashboard,
  FolderKanban,
  CheckSquare,
  FileText,
  StickyNote,
  BookOpen,
  Bell,
  Users,
  UserCircle,
  BarChart3,
  KanbanSquare,
  Rocket,
  GitBranch,
  Webhook,
  Calendar,
  LogOut,
} from 'lucide-react';
import { useLogoutMutation } from '@/features/auth/authApi';
import { useAppDispatch, useAppSelector } from '@/hooks/useAppDispatch';
import { logout } from '@/features/auth/authSlice';

const navItems = [
  { to: '/', icon: LayoutDashboard, label: 'Dashboard' },
  { to: '/projects', icon: FolderKanban, label: 'Projects' },
  { to: '/tasks', icon: CheckSquare, label: 'Tasks' },
  { to: '/workspace', icon: UserCircle, label: 'My Workspace' },
  { to: '/reports', icon: FileText, label: 'Reports' },
  { to: '/notes', icon: StickyNote, label: 'Notes' },
  { to: '/knowledge-base', icon: BookOpen, label: 'Knowledge Base' },
  { to: '/notifications', icon: Bell, label: 'Notifications' },
  { to: '/users', icon: Users, label: 'Users' },
  { to: '/analytics', icon: BarChart3, label: 'Analytics' },
  { to: '/tasks/kanban', icon: KanbanSquare, label: 'Task Board' },
  { to: '/sprints', icon: Rocket, label: 'Sprints', roles: ['manager', 'director'] },
  { to: '/workflows', icon: GitBranch, label: 'Workflows', roles: ['manager', 'director'] },
  { to: '/webhooks', icon: Webhook, label: 'Webhooks', roles: ['director'] },
  { to: '/calendar', icon: Calendar, label: 'Calendar' },
];

export function Sidebar() {
  const dispatch = useAppDispatch();
  const user = useAppSelector((s) => s.auth.user);
  const [logoutApi] = useLogoutMutation();

  const handleLogout = async () => {
    try {
      const refreshToken = localStorage.getItem('refreshToken');
      if (refreshToken) await logoutApi({ refreshToken }).unwrap();
    } catch {
      // proceed with logout anyway
    }
    dispatch(logout());
  };

  const filteredNav = navItems.filter((item) => {
    if (item.to === '/users' && user?.role === 'employee') return false;
    if (item.to === '/analytics' && user?.role === 'employee') return false;
    if ('roles' in item && item.roles && !item.roles.includes(user?.role || '')) return false;
    return true;
  });

  return (
    <aside className="w-64 bg-white border-r border-gray-200 flex flex-col">
      <div className="p-6 border-b border-gray-200">
        <h1 className="text-xl font-bold text-blue-600">CompanyOS</h1>
      </div>
      <nav className="flex-1 p-4 space-y-1 overflow-y-auto">
        {filteredNav.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.to === '/'}
            className={({ isActive }) =>
              cn(
                'flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors',
                isActive
                  ? 'bg-blue-50 text-blue-700'
                  : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
              )
            }
          >
            <item.icon className="h-5 w-5" />
            {item.label}
          </NavLink>
        ))}
      </nav>
      <div className="p-4 border-t border-gray-200">
        <div className="flex items-center gap-3 mb-3 px-3">
          <div className="h-8 w-8 rounded-full bg-blue-100 flex items-center justify-center">
            <span className="text-sm font-medium text-blue-600">
              {user?.firstName?.charAt(0)}{user?.lastName?.charAt(0)}
            </span>
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-gray-900 truncate">
              {user?.firstName} {user?.lastName}
            </p>
            <p className="text-xs text-gray-500 capitalize">{user?.role}</p>
          </div>
        </div>
        <button
          onClick={handleLogout}
          className="flex items-center gap-3 w-full px-3 py-2 rounded-lg text-sm font-medium text-gray-600 hover:bg-gray-50 hover:text-red-600 transition-colors"
        >
          <LogOut className="h-5 w-5" />
          Logout
        </button>
      </div>
    </aside>
  );
}
