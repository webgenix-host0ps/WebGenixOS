export interface User {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  role: 'director' | 'manager' | 'employee';
  isActive: boolean;
  isEmailVerified: boolean;
  avatar?: string;
  phone?: string;
  department?: string;
  position?: string;
  lastLoginAt?: string;
  createdAt: string;
  updatedAt: string;
}

export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
}

export interface LoginResponse {
  user: User;
  tokens: AuthTokens;
}

export type ProjectStatus = 'planning' | 'active' | 'on_hold' | 'completed' | 'archived';
export type MemberRole = 'owner' | 'manager' | 'member' | 'viewer';

export interface ProjectMember {
  user: Pick<User, 'id' | 'firstName' | 'lastName' | 'email' | 'avatar'>;
  role: MemberRole;
  joinedAt: string;
}

export interface Milestone {
  _id: string;
  title: string;
  description?: string;
  dueDate?: string;
  completedAt?: string;
  status: 'pending' | 'in_progress' | 'completed';
}

export interface Project {
  _id: string;
  name: string;
  description?: string;
  status: ProjectStatus;
  startDate?: string;
  endDate?: string;
  members: ProjectMember[];
  milestones: Milestone[];
  activityLogs: ActivityLog[];
  createdBy: string;
  createdAt: string;
  updatedAt: string;
}

export interface ActivityLog {
  action: string;
  userId: string;
  description: string;
  metadata?: Record<string, unknown>;
  createdAt: string;
}

export type TaskStatus = 'backlog' | 'ready' | 'in_progress' | 'review' | 'blocked' | 'completed' | 'archived';
export type TaskPriority = 'none' | 'low' | 'medium' | 'high' | 'critical';
export type IssueType = 'task' | 'story' | 'bug' | 'epic' | 'subtask';
export type SprintStatus = 'planning' | 'active' | 'completed' | 'cancelled';
export type WorkflowStep = string;
export type WebhookEvent = 'task.created' | 'task.updated' | 'task.deleted' | 'task.status_changed' | 'project.created' | 'comment.added' | 'sprint.started' | 'sprint.completed' | 'report.submitted' | 'report.approved';

export interface Task {
  _id: string;
  title: string;
  description?: string;
  issueType: IssueType;
  status: TaskStatus;
  priority: TaskPriority;
  storyPoints?: number;
  sprint?: string | { _id: string; name: string };
  project?: string | { _id: string; name: string };
  assignees: any[];
  createdBy: any;
  dueDate?: string;
  originalEstimate?: number;
  estimatedHours?: number;
  actualHours?: number;
  remainingEstimate?: number;
  tags: string[];
  labels: string[];
  checklists: any[];
  comments: Comment[];
  dependencies: any[];
  subtasks: any[];
  watchers: string[];
  worklogs: Worklog[];
  isRecurring: boolean;
  parentTask?: string;
  epicLink?: string;
  completedAt?: string;
  createdAt: string;
  updatedAt: string;
}

export interface Worklog {
  _id: string;
  userId: string | { _id: string; firstName: string; lastName: string };
  description: string;
  hours: number;
  date: string;
  createdAt: string;
}

export interface Sprint {
  _id: string;
  name: string;
  goal?: string;
  project: string | { _id: string; name: string };
  status: SprintStatus;
  startDate: string;
  endDate: string;
  createdAt: string;
}

export interface Workflow {
  _id: string;
  name: string;
  description?: string;
  project?: string;
  isActive: boolean;
  transitions: { from: string; to: string; name: string; requiredRole?: string[] }[];
  createdAt: string;
}

export interface Attachment {
  _id: string;
  originalName: string;
  fileName: string;
  mimeType: string;
  size: number;
  url: string;
  resourceType: string;
  resourceId: string;
  uploadedBy: any;
  createdAt: string;
}

export interface Webhook {
  _id: string;
  name: string;
  url: string;
  events: WebhookEvent[];
  project?: string;
  isActive: boolean;
  lastTriggeredAt?: string;
  createdAt: string;
}

export interface ChecklistItem {
  _id: string;
  title: string;
  isCompleted: boolean;
}

export interface Comment {
  _id: string;
  content: string;
  userId: string | Pick<User, 'id' | 'firstName' | 'lastName' | 'avatar'>;
  attachments?: string[];
  createdAt: string;
}

export type ReportType = 'daily' | 'weekly' | 'monthly';
export type ReportStatus = 'draft' | 'submitted' | 'approved' | 'rejected';

export interface Report {
  _id: string;
  type: ReportType;
  status: ReportStatus;
  userId: string;
  workCompleted: string;
  completedTaskIds: string[];
  blockers?: string;
  tomorrowPlan?: string;
  achievements?: string;
  challenges?: string;
  periodStart: string;
  periodEnd: string;
  submittedAt?: string;
  approvedBy?: string;
  rejectionReason?: string;
  createdAt: string;
  updatedAt: string;
}

export interface Note {
  _id: string;
  title: string;
  content: string;
  category?: string;
  tags: string[];
  isPinned: boolean;
  color?: string;
  userId: string;
  version: number;
  createdAt: string;
  updatedAt: string;
}

export interface KnowledgeArticle {
  _id: string;
  title: string;
  content: string;
  excerpt?: string;
  status: 'draft' | 'published' | 'archived';
  visibility: 'public' | 'team' | 'private';
  category?: string;
  tags: string[];
  author: string | Pick<User, 'id' | 'firstName' | 'lastName' | 'avatar'>;
  version: number;
  createdAt: string;
  updatedAt: string;
}

export interface Notification {
  _id: string;
  recipient: string;
  type: string;
  title: string;
  message: string;
  isRead: boolean;
  readAt?: string;
  resourceType: string;
  resourceId?: string;
  actor?: string;
  createdAt: string;
}

export interface PaginatedResponse<T> {
  success: boolean;
  data: T[];
  meta: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
    hasNextPage: boolean;
    hasPrevPage: boolean;
  };
}

export interface ApiResponse<T> {
  success: boolean;
  data: T;
  message?: string;
  meta?: PaginatedResponse<T>['meta'];
}
