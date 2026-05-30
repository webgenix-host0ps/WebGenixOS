import { Schema, Document, SchemaTimestampsConfig } from 'mongoose';

export interface IBaseDocument extends Document, SchemaTimestampsConfig {
  createdBy?: Schema.Types.ObjectId;
  updatedBy?: Schema.Types.ObjectId;
  isDeleted: boolean;
  deletedAt?: Date;
  deletedBy?: Schema.Types.ObjectId;
}

export const baseSchemaOptions = {
  timestamps: true,
  toJSON: {
    virtuals: true,
    transform: function (_doc: unknown, ret: Record<string, unknown>) {
      delete ret.__v;
      return ret;
    },
  },
  toObject: {
    virtuals: true,
    transform: function (_doc: unknown, ret: Record<string, unknown>) {
      delete ret.__v;
      return ret;
    },
  },
};

export function addBaseSchemaFields(schema: Schema): void {
  schema.add({
    createdBy: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      index: true,
    },
    updatedBy: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      index: true,
    },
    isDeleted: {
      type: Boolean,
      default: false,
      index: true,
    },
    deletedAt: {
      type: Date,
      default: null,
    },
    deletedBy: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
  });

  schema.pre('find', function () {
    void this.where({ isDeleted: false });
  });

  schema.pre('findOne', function () {
    void this.where({ isDeleted: false });
  });

  schema.pre('countDocuments', function () {
    void this.where({ isDeleted: false });
  });

  schema.pre('aggregate', function () {
    void this.pipeline().unshift({ $match: { isDeleted: false } });
  });

  schema.methods.softDelete = async function (userId: Schema.Types.ObjectId): Promise<void> {
    this.isDeleted = true;
    this.deletedAt = new Date();
    this.deletedBy = userId;
    await this.save();
  };

  schema.methods.restore = async function (): Promise<void> {
    this.isDeleted = false;
    this.deletedAt = null;
    this.deletedBy = null;
    await this.save();
  };
}
