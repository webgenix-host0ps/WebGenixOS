export type TaskStatus = 'backlog' | 'ready' | 'in_progress' | 'review' | 'blocked' | 'completed' | 'archived';
export type TaskPriority = 'none' | 'low' | 'medium' | 'high' | 'critical';
export type IssueType = 'task' | 'story' | 'bug' | 'epic' | 'subtask';

export interface IChecklistItem {
  title: string;
  isCompleted: boolean;
  completedBy?: string;
  completedAt?: Date;
}

export interface IComment {
  content: string;
  userId: string;
  mentions?: string[];
  attachments?: string[];
  editedAt?: Date;
  createdAt: Date;
}

export interface ITaskDependency {
  taskId: string;
  type: 'blocks' | 'depends_on' | 'relates_to' | 'duplicates';
}

export interface ISubtask {
  title: string;
  status: TaskStatus;
  assignee?: string;
  createdAt: Date;
}

export interface IWorklog {
  userId: string;
  description: string;
  hours: number;
  date: Date;
  createdAt: Date;
}

export interface ITask {
  _id: string;
  title: string;
  description?: string;
  issueType: IssueType;
  status: TaskStatus;
  priority: TaskPriority;
  storyPoints?: number;
  sprint?: string;
  project?: string;
  assignees: string[];
  createdBy: string;
  updatedBy?: string;
  dueDate?: Date;
  originalEstimate?: number;
  estimatedHours?: number;
  actualHours?: number;
  remainingEstimate?: number;
  tags: string[];
  labels: string[];
  checklists: IChecklistItem[];
  comments: IComment[];
  dependencies: ITaskDependency[];
  subtasks: ISubtask[];
  watchers: string[];
  worklogs: IWorklog[];
  isRecurring: boolean;
  recurringPattern?: string;
  parentTask?: string;
  epicLink?: string;
  completedAt?: Date;
  createdAt: Date;
  updatedAt: Date;
  isDeleted: boolean;
}

export interface CreateTaskDto {
  title: string;
  description?: string;
  issueType?: IssueType;
  priority?: TaskPriority;
  storyPoints?: number;
  sprint?: string;
  project?: string;
  assignees?: string[];
  dueDate?: string;
  originalEstimate?: number;
  estimatedHours?: number;
  remainingEstimate?: number;
  tags?: string[];
  labels?: string[];
  isRecurring?: boolean;
  recurringPattern?: string;
  parentTask?: string;
  epicLink?: string;
}

export interface UpdateTaskDto {
  title?: string;
  description?: string;
  issueType?: IssueType;
  status?: TaskStatus;
  priority?: TaskPriority;
  storyPoints?: number;
  sprint?: string;
  assignees?: string[];
  dueDate?: string;
  originalEstimate?: number;
  estimatedHours?: number;
  actualHours?: number;
  remainingEstimate?: number;
  tags?: string[];
  labels?: string[];
  isRecurring?: boolean;
  recurringPattern?: string;
  epicLink?: string;
}

export interface AddCommentDto {
  content: string;
  mentions?: string[];
  attachments?: string[];
}

export interface LogWorkDto {
  hours: number;
  description: string;
  date?: string;
}
