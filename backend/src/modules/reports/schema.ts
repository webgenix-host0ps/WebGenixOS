import mongoose, { Schema, Document } from 'mongoose';
import { addBaseSchemaFields, baseSchemaOptions } from '@database/baseSchema';
import { ReportType, ReportStatus } from './types';

export interface IReportDocument extends Document {
  type: ReportType;
  status: ReportStatus;
  userId: Schema.Types.ObjectId;
  workCompleted: string;
  completedTaskIds: Schema.Types.ObjectId[];
  blockers?: string;
  tomorrowPlan?: string;
  achievements?: string;
  challenges?: string;
  nextMonthGoals?: string;
  periodStart: Date;
  periodEnd: Date;
  submittedAt?: Date;
  approvedBy?: Schema.Types.ObjectId;
  approvedAt?: Date;
  rejectionReason?: string;
  createdBy?: Schema.Types.ObjectId;
  updatedBy?: Schema.Types.ObjectId;
  isDeleted: boolean;
  deletedAt?: Date;
  deletedBy?: Schema.Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

const reportSchema = new Schema<IReportDocument>(
  {
    type: {
      type: String,
      enum: ['daily', 'weekly', 'monthly'] as ReportType[],
      required: [true, 'Report type is required'],
      index: true,
    },
    status: {
      type: String,
      enum: ['draft', 'submitted', 'approved', 'rejected'] as ReportStatus[],
      default: 'draft',
      index: true,
    },
    userId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'User ID is required'],
      index: true,
    },
    workCompleted: {
      type: String,
      required: [true, 'Work completed description is required'],
      maxlength: [5000, 'Work completed cannot exceed 5000 characters'],
    },
    completedTaskIds: [{
      type: Schema.Types.ObjectId,
      ref: 'Task',
    }],
    blockers: {
      type: String,
      maxlength: [2000, 'Blockers cannot exceed 2000 characters'],
      default: null,
    },
    tomorrowPlan: {
      type: String,
      maxlength: [5000, 'Tomorrow plan cannot exceed 5000 characters'],
      default: null,
    },
    achievements: {
      type: String,
      maxlength: [5000, 'Achievements cannot exceed 5000 characters'],
      default: null,
    },
    challenges: {
      type: String,
      maxlength: [5000, 'Challenges cannot exceed 5000 characters'],
      default: null,
    },
    nextMonthGoals: {
      type: String,
      maxlength: [5000, 'Goals cannot exceed 5000 characters'],
      default: null,
    },
    periodStart: {
      type: Date,
      required: [true, 'Period start date is required'],
    },
    periodEnd: {
      type: Date,
      required: [true, 'Period end date is required'],
    },
    submittedAt: { type: Date, default: null },
    approvedBy: { type: Schema.Types.ObjectId, ref: 'User', default: null },
    approvedAt: { type: Date, default: null },
    rejectionReason: { type: String, default: null },
  },
  baseSchemaOptions
);

addBaseSchemaFields(reportSchema);

reportSchema.index({ userId: 1, type: 1, isDeleted: 1 });
reportSchema.index({ userId: 1, periodStart: 1, periodEnd: 1, isDeleted: 1 });
reportSchema.index({ status: 1, isDeleted: 1 });
reportSchema.index({ type: 1, status: 1, isDeleted: 1 });

const Report = mongoose.model<IReportDocument>('Report', reportSchema);
export default Report;
