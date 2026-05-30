import mongoose, { Schema, Document } from 'mongoose';
import { addBaseSchemaFields, baseSchemaOptions } from '@database/baseSchema';
import { IWorkflowTransition } from './types';

export interface IWorkflowDocument extends Document {
  name: string;
  description?: string;
  project?: Schema.Types.ObjectId;
  isActive: boolean;
  transitions: IWorkflowTransition[];
  createdBy?: Schema.Types.ObjectId;
  updatedBy?: Schema.Types.ObjectId;
  isDeleted: boolean;
  deletedAt?: Date;
  deletedBy?: Schema.Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

const transitionSchema = new Schema<IWorkflowTransition>(
  {
    from: { type: String, required: true },
    to: { type: String, required: true },
    name: { type: String, required: true },
    requiredRole: [{ type: String }],
  },
  { _id: false }
);

const workflowSchema = new Schema<IWorkflowDocument>(
  {
    name: {
      type: String,
      required: [true, 'Workflow name is required'],
      unique: true,
      trim: true,
      minlength: [2, 'Workflow name must be at least 2 characters'],
      maxlength: [200, 'Workflow name cannot exceed 200 characters'],
    },
    description: {
      type: String,
      trim: true,
      maxlength: [2000, 'Description cannot exceed 2000 characters'],
      default: null,
    },
    project: {
      type: Schema.Types.ObjectId,
      ref: 'Project',
      index: true,
      default: null,
    },
    isActive: {
      type: Boolean,
      default: true,
      index: true,
    },
    transitions: { type: [transitionSchema], default: [] },
  },
  baseSchemaOptions
);

addBaseSchemaFields(workflowSchema);

workflowSchema.index({ project: 1, isActive: 1, isDeleted: 1 });
workflowSchema.index({ name: 1, isDeleted: 1 });

const Workflow = mongoose.model<IWorkflowDocument>('Workflow', workflowSchema);
export default Workflow;
