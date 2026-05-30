import Session, { ISessionDocument } from './schema';

class SessionRepository {
  async create(data: {
    userId: string;
    refreshToken: string;
    deviceInfo: { userAgent?: string; ip?: string; platform?: string };
    expiresAt: Date;
  }): Promise<ISessionDocument> {
    const session = new Session(data);
    return session.save();
  }

  async findByRefreshToken(token: string): Promise<ISessionDocument | null> {
    return Session.findOne({ refreshToken: token, isRevoked: false }).exec();
  }

  async revokeSession(id: string): Promise<ISessionDocument | null> {
    return Session.findByIdAndUpdate(
      id,
      { $set: { isRevoked: true, revokedAt: new Date() } },
      { new: true }
    ).exec();
  }

  async revokeAllUserSessions(userId: string, excludeSessionId?: string): Promise<void> {
    const filter: Record<string, unknown> = { userId, isRevoked: false };
    if (excludeSessionId) {
      filter._id = { $ne: excludeSessionId };
    }
    await Session.updateMany(
      filter,
      { $set: { isRevoked: true, revokedAt: new Date() } }
    ).exec();
  }

  async getUserSessions(userId: string): Promise<ISessionDocument[]> {
    return Session.find({ userId, isRevoked: false })
      .sort({ createdAt: -1 })
      .exec();
  }

  async revokeExpiredSessions(): Promise<void> {
    await Session.updateMany(
      { expiresAt: { $lte: new Date() }, isRevoked: false },
      { $set: { isRevoked: true, revokedAt: new Date() } }
    ).exec();
  }
}

export default new SessionRepository();
