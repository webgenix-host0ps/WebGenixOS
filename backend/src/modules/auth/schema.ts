import mongoose, { Schema, Document } from 'mongoose';

export interface ISessionDocument extends Document {
  userId: Schema.Types.ObjectId;
  refreshToken: string;
  deviceInfo: {
    userAgent?: string;
    ip?: string;
    platform?: string;
  };
  isRevoked: boolean;
  revokedAt?: Date;
  expiresAt: Date;
  createdAt: Date;
  updatedAt: Date;
}

const sessionSchema = new Schema<ISessionDocument>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'User ID is required'],
      index: true,
    },
    refreshToken: {
      type: String,
      required: [true, 'Refresh token is required'],
      index: true,
    },
    deviceInfo: {
      userAgent: { type: String, default: null },
      ip: { type: String, default: null },
      platform: { type: String, default: null },
    },
    isRevoked: {
      type: Boolean,
      default: false,
      index: true,
    },
    revokedAt: {
      type: Date,
      default: null,
    },
    expiresAt: {
      type: Date,
      required: [true, 'Expiration date is required'],
      index: { expireAfterSeconds: 0 },
    },
  },
  {
    timestamps: true,
    toJSON: {
      transform: function (_doc: unknown, ret: Record<string, unknown>) {
        delete ret.refreshToken;
        delete ret.__v;
        return ret;
      },
    },
  }
);

sessionSchema.index({ userId: 1, isRevoked: 1 });
sessionSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

const Session = mongoose.model<ISessionDocument>('Session', sessionSchema);
export default Session;
