import mongoose, { Schema, Document } from 'mongoose';
import { addBaseSchemaFields, baseSchemaOptions } from '@database/baseSchema';
import { AttachmentResourceType } from './types';

export interface IAttachmentDocument extends Document {
  originalName: string;
  fileName: string;
  mimeType: string;
  size: number;
  path: string;
  resourceType: AttachmentResourceType;
  resourceId: Schema.Types.ObjectId;
  createdBy?: Schema.Types.ObjectId;
  updatedBy?: Schema.Types.ObjectId;
  isDeleted: boolean;
  deletedAt?: Date;
  deletedBy?: Schema.Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

const attachmentSchema = new Schema<IAttachmentDocument>(
  {
    originalName: {
      type: String,
      required: [true, 'Original name is required'],
      trim: true,
    },
    fileName: {
      type: String,
      required: [true, 'File name is required'],
      trim: true,
    },
    mimeType: {
      type: String,
      required: [true, 'MIME type is required'],
    },
    size: {
      type: Number,
      required: [true, 'File size is required'],
      min: 0,
    },
    path: {
      type: String,
      required: [true, 'File path is required'],
    },
    resourceType: {
      type: String,
      enum: ['task', 'comment', 'project', 'user', 'report'] as AttachmentResourceType[],
      required: [true, 'Resource type is required'],
    },
    resourceId: {
      type: Schema.Types.ObjectId,
      required: [true, 'Resource ID is required'],
    },
  },
  baseSchemaOptions
);

addBaseSchemaFields(attachmentSchema);

attachmentSchema.index({ resourceType: 1, resourceId: 1 });
attachmentSchema.index({ createdBy: 1 });

const Attachment = mongoose.model<IAttachmentDocument>('Attachment', attachmentSchema);
export default Attachment;
