import { useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useGetProjectByIdQuery, useUpdateProjectMutation, useAddMilestoneMutation, useAddProjectMemberMutation } from './projectsApi';
import { useGetProjectTasksQuery } from '@/features/tasks/tasksApi';
import { formatDate } from '@/lib/utils';
import { ArrowLeft, Plus, CheckCircle, Clock } from 'lucide-react';

export function ProjectDetailPage() {
  const { id } = useParams<{ id: string }>();
  const { data: projectData, isLoading } = useGetProjectByIdQuery(id!);
  const { data: tasksData } = useGetProjectTasksQuery(id!);
  const [updateProject] = useUpdateProjectMutation();

  const project = projectData?.data;
  const tasks = tasksData?.data || [];

  if (isLoading) return <div className="text-center py-12 text-gray-500">Loading...</div>;
  if (!project) return <div className="text-center py-12 text-gray-500">Project not found</div>;

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Link to="/projects" className="text-gray-400 hover:text-gray-600">
          <ArrowLeft className="h-5 w-5" />
        </Link>
        <div>
          <div className="flex items-center gap-3">
            <h1 className="text-2xl font-bold text-gray-900">{project.name}</h1>
            <span className={`text-xs px-2 py-1 rounded ${
              project.status === 'active' ? 'bg-green-100 text-green-700' :
              project.status === 'planning' ? 'bg-blue-100 text-blue-700' :
              project.status === 'on_hold' ? 'bg-yellow-100 text-yellow-700' :
              project.status === 'completed' ? 'bg-gray-100 text-gray-700' :
              'bg-red-100 text-red-700'
            }`}>
              {project.status.replace('_', ' ')}
            </span>
          </div>
          <p className="text-gray-500 mt-1">{project.description}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
            <h2 className="text-lg font-semibold mb-4">Tasks</h2>
            {tasks.length === 0 ? (
              <p className="text-gray-500 text-sm">No tasks in this project</p>
            ) : (
              <div className="space-y-2">
                {tasks.map((task: any) => (
                  <Link
                    key={task._id}
                    to={`/tasks/${task._id}`}
                    className="flex items-center justify-between p-3 bg-gray-50 rounded-lg hover:bg-gray-100"
                  >
                    <div className="flex items-center gap-3">
                      <span className={`w-2 h-2 rounded-full ${
                        task.status === 'completed' ? 'bg-green-500' :
                        task.status === 'in_progress' ? 'bg-blue-500' :
                        'bg-gray-300'
                      }`} />
                      <span className="text-sm font-medium">{task.title}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className={`text-xs px-2 py-1 rounded ${
                        task.priority === 'critical' ? 'bg-red-100 text-red-700' :
                        task.priority === 'high' ? 'bg-orange-100 text-orange-700' :
                        'bg-gray-100 text-gray-600'
                      }`}>
                        {task.priority}
                      </span>
                      <span className="text-xs text-gray-400">{task.status}</span>
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </div>

          <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
            <h2 className="text-lg font-semibold mb-4">Milestones</h2>
            {project.milestones?.length === 0 ? (
              <p className="text-gray-500 text-sm">No milestones defined</p>
            ) : (
              <div className="space-y-3">
                {project.milestones?.map((milestone: any) => (
                  <div key={milestone._id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                    <div className="flex items-center gap-3">
                      {milestone.status === 'completed' ? (
                        <CheckCircle className="h-5 w-5 text-green-500" />
                      ) : (
                        <Clock className="h-5 w-5 text-blue-500" />
                      )}
                      <div>
                        <p className="text-sm font-medium">{milestone.title}</p>
                        {milestone.dueDate && (
                          <p className="text-xs text-gray-400">Due: {formatDate(milestone.dueDate)}</p>
                        )}
                      </div>
                    </div>
                    <span className={`text-xs px-2 py-1 rounded ${
                      milestone.status === 'completed' ? 'bg-green-100 text-green-700' :
                      milestone.status === 'in_progress' ? 'bg-blue-100 text-blue-700' :
                      'bg-gray-100 text-gray-600'
                    }`}>
                      {milestone.status.replace('_', ' ')}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="space-y-6">
          <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
            <h2 className="text-lg font-semibold mb-4">Details</h2>
            <div className="space-y-3 text-sm">
              <div className="flex justify-between">
                <span className="text-gray-500">Status</span>
                <span className="font-medium capitalize">{project.status.replace('_', ' ')}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">Members</span>
                <span className="font-medium">{project.members?.length || 0}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">Tasks</span>
                <span className="font-medium">{tasks.length}</span>
              </div>
              {project.startDate && (
                <div className="flex justify-between">
                  <span className="text-gray-500">Start Date</span>
                  <span className="font-medium">{formatDate(project.startDate)}</span>
                </div>
              )}
              {project.endDate && (
                <div className="flex justify-between">
                  <span className="text-gray-500">End Date</span>
                  <span className="font-medium">{formatDate(project.endDate)}</span>
                </div>
              )}
            </div>
          </div>

          <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
            <h2 className="text-lg font-semibold mb-4">Team</h2>
            <div className="space-y-2">
              {project.members?.map((member: any, idx: number) => (
                <div key={idx} className="flex items-center gap-3 p-2 rounded-lg hover:bg-gray-50">
                  <div className="h-8 w-8 rounded-full bg-blue-100 flex items-center justify-center">
                    <span className="text-xs font-medium text-blue-600">
                      {member.user?.firstName?.charAt(0)}{member.user?.lastName?.charAt(0)}
                    </span>
                  </div>
                  <div>
                    <p className="text-sm font-medium">
                      {member.user?.firstName} {member.user?.lastName}
                    </p>
                    <p className="text-xs text-gray-400 capitalize">{member.role}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
