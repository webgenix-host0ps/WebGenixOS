import mongoose, { Schema, Document } from 'mongoose';
import { addBaseSchemaFields, baseSchemaOptions } from '@database/baseSchema';

export interface INoteDocument extends Document {
  title: string;
  content: string;
  category?: string;
  tags: string[];
  isPinned: boolean;
  color?: string;
  userId: Schema.Types.ObjectId;
  version: number;
  createdBy?: Schema.Types.ObjectId;
  updatedBy?: Schema.Types.ObjectId;
  isDeleted: boolean;
  deletedAt?: Date;
  deletedBy?: Schema.Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

export interface IVersionDocument extends Document {
  noteId: Schema.Types.ObjectId;
  content: string;
  title: string;
  version: number;
  createdBy: Schema.Types.ObjectId;
  createdAt: Date;
}

const noteSchema = new Schema<INoteDocument>(
  {
    title: {
      type: String,
      required: [true, 'Note title is required'],
      trim: true,
      maxlength: [500, 'Title cannot exceed 500 characters'],
    },
    content: {
      type: String,
      required: [true, 'Note content is required'],
    },
    category: {
      type: String,
      trim: true,
      index: true,
      default: null,
    },
    tags: [{ type: String, trim: true, index: true }],
    isPinned: {
      type: Boolean,
      default: false,
      index: true,
    },
    color: {
      type: String,
      default: null,
    },
    userId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'User ID is required'],
      index: true,
    },
    version: {
      type: Number,
      default: 1,
    },
  },
  baseSchemaOptions
);

addBaseSchemaFields(noteSchema);

noteSchema.index({ userId: 1, isPinned: -1, updatedAt: -1 });
noteSchema.index({ userId: 1, category: 1 });
noteSchema.index({ title: 'text', content: 'text', tags: 'text' });

const versionSchema = new Schema<IVersionDocument>(
  {
    noteId: {
      type: Schema.Types.ObjectId,
      ref: 'Note',
      required: true,
      index: true,
    },
    content: { type: String, required: true },
    title: { type: String, required: true },
    version: { type: Number, required: true },
    createdBy: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    createdAt: { type: Date, default: Date.now },
  },
  { timestamps: false }
);

versionSchema.index({ noteId: 1, version: -1 });

const Note = mongoose.model<INoteDocument>('Note', noteSchema);
const NoteVersion = mongoose.model<IVersionDocument>('NoteVersion', versionSchema);

export { Note, NoteVersion };
