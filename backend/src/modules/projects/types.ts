export type ProjectStatus = 'planning' | 'active' | 'on_hold' | 'completed' | 'archived';

export type MemberRole = 'owner' | 'manager' | 'member' | 'viewer';

export interface IProjectMember {
  user: string;
  role: MemberRole;
  joinedAt: Date;
}

export interface IMilestone {
  title: string;
  description?: string;
  dueDate?: Date;
  completedAt?: Date;
  status: 'pending' | 'in_progress' | 'completed';
}

export interface IActivityLog {
  action: string;
  userId: string;
  description: string;
  metadata?: Record<string, unknown>;
  createdAt: Date;
}

export interface IProject {
  _id: string;
  name: string;
  description?: string;
  status: ProjectStatus;
  startDate?: Date;
  endDate?: Date;
  members: IProjectMember[];
  milestones: IMilestone[];
  activityLogs: IActivityLog[];
  createdBy: string;
  updatedBy?: string;
  createdAt: Date;
  updatedAt: Date;
  isDeleted: boolean;
}

export interface CreateProjectDto {
  name: string;
  description?: string;
  startDate?: string;
  endDate?: string;
}

export interface UpdateProjectDto {
  name?: string;
  description?: string;
  status?: ProjectStatus;
  startDate?: string;
  endDate?: string;
}

export interface AddMemberDto {
  userId: string;
  role?: MemberRole;
}

export interface MilestoneDto {
  title: string;
  description?: string;
  dueDate?: string;
}
