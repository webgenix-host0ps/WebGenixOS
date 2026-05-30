import { v4 as uuidv4 } from 'uuid';
import { sign } from 'jsonwebtoken';
import argon2 from 'argon2';
import config from '@config/index';
import UserRepository from '@modules/users/repository';
import User from '@modules/users/schema';
import SessionRepository from './repository';
import { TokenPair, LoginResponse, RegisterDto } from './types';
import { UnauthorizedError, ConflictError, BadRequestError } from '@utils/errors';
import { JwtPayload } from '@middleware/auth';
import logger from '@utils/logger';

class AuthService {
  private generateAccessToken(payload: Omit<JwtPayload, 'type'>): string {
    return sign(
      { ...payload, type: 'access' },
      config.jwt.accessToken.secret,
      { expiresIn: config.jwt.accessToken.expiresIn as any }
    );
  }

  private generateRefreshToken(): string {
    return uuidv4();
  }

  private sanitizeUser(user: Record<string, unknown>) {
    return {
      id: user._id as string,
      firstName: user.firstName as string,
      lastName: user.lastName as string,
      email: user.email as string,
      role: user.role as string,
      avatar: user.avatar as string | undefined,
    };
  }

  async register(
    data: RegisterDto,
    deviceInfo: { userAgent?: string; ip?: string; platform?: string }
  ): Promise<LoginResponse> {
    const existingUser = await UserRepository.findByEmail(data.email);
    if (existingUser) {
      throw new ConflictError('A user with this email already exists');
    }

    const hashedPassword = await argon2.hash(data.password);
    const user = await UserRepository.create({
      ...data,
      password: hashedPassword,
      role: 'employee',
    });

    const tokens = await this.createSession(
      user._id.toString(),
      deviceInfo
    );

    logger.info(`User registered: ${user.email}`);
    return { user: this.sanitizeUser(user.toObject()), tokens };
  }

  async login(
    email: string,
    password: string,
    deviceInfo: { userAgent?: string; ip?: string; platform?: string }
  ): Promise<LoginResponse> {
    const user = await UserRepository.findByEmailWithPassword(email);
    if (!user) {
      throw new UnauthorizedError('Invalid email or password');
    }

    if (!user.isActive) {
      throw new UnauthorizedError('Account is deactivated');
    }

    const isPasswordValid = await argon2.verify(user.password, password);
    if (!isPasswordValid) {
      throw new UnauthorizedError('Invalid email or password');
    }

    await UserRepository.updateLastLogin(user._id.toString());

    const tokens = await this.createSession(
      user._id.toString(),
      deviceInfo
    );

    logger.info(`User logged in: ${user.email}`);
    return { user: this.sanitizeUser(user.toObject()), tokens };
  }

  async refreshAccessToken(
    refreshToken: string,
    deviceInfo: { userAgent?: string; ip?: string; platform?: string }
  ): Promise<TokenPair> {
    const session = await SessionRepository.findByRefreshToken(refreshToken);
    if (!session) {
      throw new UnauthorizedError('Invalid refresh token');
    }

    if (session.expiresAt < new Date()) {
      await SessionRepository.revokeSession(session._id.toString());
      throw new UnauthorizedError('Refresh token expired');
    }

    await SessionRepository.revokeSession(session._id.toString());

    const tokens = await this.createSession(
      session.userId.toString(),
      deviceInfo
    );

    return tokens;
  }

  async logout(refreshToken: string): Promise<void> {
    const session = await SessionRepository.findByRefreshToken(refreshToken);
    if (session) {
      await SessionRepository.revokeSession(session._id.toString());
      logger.info(`Session revoked: ${session._id}`);
    }
  }

  async logoutAllSessions(userId: string, currentSessionId?: string): Promise<void> {
    await SessionRepository.revokeAllUserSessions(userId, currentSessionId);
    logger.info(`All sessions revoked for user: ${userId}`);
  }

  async getActiveSessions(userId: string) {
    return SessionRepository.getUserSessions(userId);
  }

  private async createSession(
    userId: string,
    deviceInfo: { userAgent?: string; ip?: string; platform?: string }
  ): Promise<TokenPair> {
    const sessionId = uuidv4();
    const refreshToken = this.generateRefreshToken();
    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + 7);

    await SessionRepository.create({
      userId,
      refreshToken,
      deviceInfo,
      expiresAt,
    });

    const accessToken = this.generateAccessToken({ userId, sessionId });
    const tokens: TokenPair = { accessToken, refreshToken };
    return tokens;
  }

  async changePassword(
    userId: string,
    currentPassword: string,
    newPassword: string
  ): Promise<void> {
    const user = await UserRepository.findByIdWithPassword(userId);
    if (!user) {
      throw new UnauthorizedError('User not found');
    }

    const isPasswordValid = await argon2.verify(user.password, currentPassword);
    if (!isPasswordValid) {
      throw new BadRequestError('Current password is incorrect');
    }

    const hashedPassword = await argon2.hash(newPassword);
    await User.updateOne({ _id: userId }, { $set: { password: hashedPassword } }).exec();

    await SessionRepository.revokeAllUserSessions(userId);
    logger.info(`Password changed for user: ${userId}`);
  }
}

export default new AuthService();
