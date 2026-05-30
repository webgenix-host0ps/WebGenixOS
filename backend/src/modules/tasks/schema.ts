import mongoose, { Schema, Document } from 'mongoose';
import { addBaseSchemaFields, baseSchemaOptions } from '@database/baseSchema';
import { TaskStatus, TaskPriority, IssueType, IChecklistItem, IComment, ITaskDependency, ISubtask, IWorklog } from './types';

export interface ITaskDocument extends Document {
  title: string;
  description?: string;
  issueType: IssueType;
  status: TaskStatus;
  priority: TaskPriority;
  storyPoints?: number;
  sprint?: Schema.Types.ObjectId;
  project?: Schema.Types.ObjectId;
  assignees: Schema.Types.ObjectId[];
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
  watchers: Schema.Types.ObjectId[];
  worklogs: IWorklog[];
  isRecurring: boolean;
  recurringPattern?: string;
  parentTask?: Schema.Types.ObjectId;
  epicLink?: Schema.Types.ObjectId;
  completedAt?: Date;
  createdBy?: Schema.Types.ObjectId;
  updatedBy?: Schema.Types.ObjectId;
  isDeleted: boolean;
  deletedAt?: Date;
  deletedBy?: Schema.Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

const checklistItemSchema = new Schema<IChecklistItem>(
  {
    title: { type: String, required: true, trim: true },
    isCompleted: { type: Boolean, default: false },
    completedBy: { type: Schema.Types.ObjectId, ref: 'User', default: null },
    completedAt: { type: Date, default: null },
  },
  { _id: true }
);

const commentSchema = new Schema<IComment>(
  {
    content: { type: String, required: true },
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true } as any,
    attachments: [{ type: String }],
    editedAt: { type: Date, default: null },
    createdAt: { type: Date, default: Date.now },
  } as any,
  { _id: true }
);

const worklogSchema = new Schema<IWorklog>(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true } as any,
    description: { type: String, default: '' },
    hours: { type: Number, required: true, min: 0.25 },
    date: { type: Date, default: Date.now },
    createdAt: { type: Date, default: Date.now },
  } as any,
  { _id: true }
);

const dependencySchema = new Schema<ITaskDependency>(
  {
    taskId: { type: Schema.Types.ObjectId, ref: 'Task', required: true } as any,
    type: { type: String, enum: ['blocks', 'depends_on', 'relates_to', 'duplicates'], required: true },
  } as any,
  { _id: false }
);

const subtaskSchema = new Schema<ISubtask>(
  {
    title: { type: String, required: true, trim: true },
    status: {
      type: String,
      enum: ['backlog', 'ready', 'in_progress', 'review', 'blocked', 'completed', 'archived'] as TaskStatus[],
      default: 'backlog',
    },
    assignee: { type: Schema.Types.ObjectId, ref: 'User', default: null },
    createdAt: { type: Date, default: Date.now },
  },
  { _id: true }
);

const taskSchema = new Schema<ITaskDocument>(
  {
    title: {
      type: String,
      required: [true, 'Task title is required'],
      trim: true,
      minlength: [2, 'Task title must be at least 2 characters'],
      maxlength: [500, 'Task title cannot exceed 500 characters'],
    },
    description: {
      type: String,
      trim: true,
      maxlength: [10000, 'Description cannot exceed 10000 characters'],
      default: null,
    },
    issueType: {
      type: String,
      enum: ['task', 'story', 'bug', 'epic', 'subtask'] as IssueType[],
      default: 'task',
      index: true,
    },
    status: {
      type: String,
      enum: ['backlog', 'ready', 'in_progress', 'review', 'blocked', 'completed', 'archived'] as TaskStatus[],
      default: 'backlog',
      index: true,
    },
    priority: {
      type: String,
      enum: ['none', 'low', 'medium', 'high', 'critical'] as TaskPriority[],
      default: 'medium',
      index: true,
    },
    storyPoints: { type: Number, default: null, min: 0 },
    sprint: {
      type: Schema.Types.ObjectId,
      ref: 'Sprint',
      index: true,
      default: null,
    },
    project: {
      type: Schema.Types.ObjectId,
      ref: 'Project',
      index: true,
      default: null,
    },
    assignees: [{
      type: Schema.Types.ObjectId,
      ref: 'User',
      index: true,
    }],
    dueDate: { type: Date, default: null },
    originalEstimate: { type: Number, default: null, min: 0 },
    estimatedHours: { type: Number, default: null, min: 0 },
    actualHours: { type: Number, default: null, min: 0 },
    remainingEstimate: { type: Number, default: null, min: 0 },
    tags: [{ type: String, trim: true }],
    labels: [{ type: String, trim: true }],
    checklists: { type: [checklistItemSchema], default: [] },
    comments: { type: [commentSchema], default: [] },
    dependencies: { type: [dependencySchema], default: [] },
    subtasks: { type: [subtaskSchema], default: [] },
    watchers: [{ type: Schema.Types.ObjectId, ref: 'User' }],
    worklogs: { type: [worklogSchema], default: [] },
    isRecurring: { type: Boolean, default: false },
    recurringPattern: { type: String, default: null },
    parentTask: { type: Schema.Types.ObjectId, ref: 'Task', default: null },
    epicLink: { type: Schema.Types.ObjectId, ref: 'Task', default: null },
    completedAt: { type: Date, default: null },
  },
  baseSchemaOptions
);

addBaseSchemaFields(taskSchema);

taskSchema.index({ status: 1, isDeleted: 1 });
taskSchema.index({ priority: 1, isDeleted: 1 });
taskSchema.index({ issueType: 1, isDeleted: 1 });
taskSchema.index({ project: 1, isDeleted: 1 });
taskSchema.index({ assignees: 1, isDeleted: 1 });
taskSchema.index({ createdBy: 1, isDeleted: 1 });
taskSchema.index({ dueDate: 1, isDeleted: 1 });
taskSchema.index({ sprint: 1, isDeleted: 1 });
taskSchema.index({ epicLink: 1, isDeleted: 1 });
taskSchema.index({ tags: 1 });
taskSchema.index({ labels: 1 });
taskSchema.index({ title: 'text', description: 'text' });
taskSchema.index({ project: 1, status: 1, isDeleted: 1 });
taskSchema.index({ project: 1, sprint: 1, isDeleted: 1 });

const Task = mongoose.model<ITaskDocument>('Task', taskSchema);
export default Task;
