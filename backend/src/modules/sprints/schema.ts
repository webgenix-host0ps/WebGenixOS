import mongoose, { Schema, Document } from 'mongoose';
import { addBaseSchemaFields, baseSchemaOptions } from '@database/baseSchema';
import { SprintStatus } from './types';

export interface ISprintDocument extends Document {
  name: string;
  goal?: string;
  project: Schema.Types.ObjectId;
  status: SprintStatus;
  startDate: Date;
  endDate: Date;
  createdBy?: Schema.Types.ObjectId;
  updatedBy?: Schema.Types.ObjectId;
  isDeleted: boolean;
  deletedAt?: Date;
  deletedBy?: Schema.Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

const sprintSchema = new Schema<ISprintDocument>(
  {
    name: {
      type: String,
      required: [true, 'Sprint name is required'],
      trim: true,
      minlength: [2, 'Sprint name must be at least 2 characters'],
      maxlength: [200, 'Sprint name cannot exceed 200 characters'],
    },
    goal: {
      type: String,
      trim: true,
      maxlength: [2000, 'Goal cannot exceed 2000 characters'],
      default: null,
    },
    project: {
      type: Schema.Types.ObjectId,
      ref: 'Project',
      required: [true, 'Project is required'],
      index: true,
    },
    status: {
      type: String,
      enum: ['planning', 'active', 'completed', 'cancelled'] as SprintStatus[],
      default: 'planning',
      index: true,
    },
    startDate: {
      type: Date,
      required: [true, 'Start date is required'],
    },
    endDate: {
      type: Date,
      required: [true, 'End date is required'],
    },
  },
  baseSchemaOptions
);

addBaseSchemaFields(sprintSchema);

sprintSchema.index({ project: 1, status: 1, isDeleted: 1 });
sprintSchema.index({ status: 1, isDeleted: 1 });

const Sprint = mongoose.model<ISprintDocument>('Sprint', sprintSchema);
export default Sprint;
