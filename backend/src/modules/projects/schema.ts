import mongoose, { Schema, Document } from 'mongoose';
import { addBaseSchemaFields, baseSchemaOptions } from '@database/baseSchema';
import { ProjectStatus, MemberRole, IProjectMember, IMilestone, IActivityLog } from './types';

export interface IProjectDocument extends Document {
  name: string;
  description?: string;
  status: ProjectStatus;
  startDate?: Date;
  endDate?: Date;
  members: IProjectMember[];
  milestones: IMilestone[];
  activityLogs: IActivityLog[];
  createdBy?: Schema.Types.ObjectId;
  updatedBy?: Schema.Types.ObjectId;
  isDeleted: boolean;
  deletedAt?: Date;
  deletedBy?: Schema.Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

const projectMemberSchema = new Schema<IProjectMember>(
  {
    user: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    } as any,
    role: {
      type: String,
      enum: ['owner', 'manager', 'member', 'viewer'] as MemberRole[],
      default: 'member',
    },
    joinedAt: {
      type: Date,
      default: Date.now,
    },
  } as any,
  { _id: false }
);

const milestoneSchema = new Schema<IMilestone>(
  {
    title: {
      type: String,
      required: [true, 'Milestone title is required'],
      trim: true,
    },
    description: {
      type: String,
      default: null,
    },
    dueDate: {
      type: Date,
      default: null,
    },
    completedAt: {
      type: Date,
      default: null,
    },
    status: {
      type: String,
      enum: ['pending', 'in_progress', 'completed'],
      default: 'pending',
    },
  },
  { _id: true }
);

const activityLogSchema = new Schema<IActivityLog>(
  {
    action: {
      type: String,
      required: true,
    },
    userId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    } as any,
    description: {
      type: String,
      required: true,
    },
    metadata: {
      type: Schema.Types.Mixed,
      default: {},
    },
    createdAt: {
      type: Date,
      default: Date.now,
    },
  } as any,
  { _id: true }
);

const projectSchema = new Schema<IProjectDocument>(
  {
    name: {
      type: String,
      required: [true, 'Project name is required'],
      trim: true,
      minlength: [3, 'Project name must be at least 3 characters'],
      maxlength: [200, 'Project name cannot exceed 200 characters'],
    },
    description: {
      type: String,
      trim: true,
      maxlength: [5000, 'Description cannot exceed 5000 characters'],
      default: null,
    },
    status: {
      type: String,
      enum: ['planning', 'active', 'on_hold', 'completed', 'archived'] as ProjectStatus[],
      default: 'planning',
      index: true,
    },
    startDate: {
      type: Date,
      default: null,
    },
    endDate: {
      type: Date,
      default: null,
    },
    members: {
      type: [projectMemberSchema],
      default: [],
    },
    milestones: {
      type: [milestoneSchema],
      default: [],
    },
    activityLogs: {
      type: [activityLogSchema],
      default: [],
    },
  },
  baseSchemaOptions
);

addBaseSchemaFields(projectSchema);

projectSchema.index({ status: 1, isDeleted: 1 });
projectSchema.index({ 'members.user': 1, isDeleted: 1 });
projectSchema.index({ createdAt: -1, isDeleted: 1 });
projectSchema.index({ name: 'text', description: 'text' });

const Project = mongoose.model<IProjectDocument>('Project', projectSchema);
export default Project;
