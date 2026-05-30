import { useGetUsersQuery } from './usersApi';
import { Users, Shield, Mail, Calendar } from 'lucide-react';
import { formatDate } from '@/lib/utils';

export function UsersPage() {
  const { data, isLoading } = useGetUsersQuery();
  const users = data?.data || [];

  const roleColors: Record<string, string> = {
    director: 'bg-purple-100 text-purple-700',
    manager: 'bg-blue-100 text-blue-700',
    employee: 'bg-green-100 text-green-700',
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Team Members</h1>
        <p className="text-gray-500 mt-1">Manage your organization's team</p>
      </div>

      {isLoading ? (
        <div className="text-center py-12 text-gray-500">Loading users...</div>
      ) : users.length === 0 ? (
        <div className="text-center py-12">
          <Users className="h-12 w-12 text-gray-300 mx-auto mb-4" />
          <p className="text-gray-500">No users found</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {users.map((user: any) => (
            <div key={user.id} className="bg-white rounded-xl p-5 shadow-sm border border-gray-100">
              <div className="flex items-start gap-4">
                <div className="h-12 w-12 rounded-full bg-blue-100 flex items-center justify-center flex-shrink-0">
                  <span className="text-lg font-medium text-blue-600">
                    {user.firstName?.charAt(0)}{user.lastName?.charAt(0)}
                  </span>
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className="font-semibold text-gray-900 truncate">
                    {user.firstName} {user.lastName}
                  </h3>
                  <div className="flex items-center gap-2 mt-1">
                    <span className={`text-xs px-2 py-0.5 rounded ${roleColors[user.role] || 'bg-gray-100'}`}>
                      {user.role}
                    </span>
                    {!user.isActive && (
                      <span className="text-xs px-2 py-0.5 rounded bg-red-100 text-red-700">Inactive</span>
                    )}
                  </div>
                </div>
              </div>
              <div className="mt-4 space-y-2 text-sm text-gray-500">
                {user.email && (
                  <div className="flex items-center gap-2">
                    <Mail className="h-4 w-4" />
                    <span className="truncate">{user.email}</span>
                  </div>
                )}
                {user.department && (
                  <div className="flex items-center gap-2">
                    <Shield className="h-4 w-4" />
                    <span>{user.department}</span>
                  </div>
                )}
                <div className="flex items-center gap-2">
                  <Calendar className="h-4 w-4" />
                  <span>Joined {formatDate(user.createdAt)}</span>
                </div>
              </div>
              {user.position && (
                <div className="mt-3 pt-3 border-t border-gray-50">
                  <span className="text-xs text-gray-400">{user.position}</span>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
