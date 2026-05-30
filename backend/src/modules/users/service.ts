import argon2 from 'argon2';
import UserRepository from './repository';
import { CreateUserDto, UpdateUserDto, IUserResponse } from './types';
import { ConflictError, NotFoundError, BadRequestError } from '@utils/errors';
import logger from '@utils/logger';

class UserService {
  private sanitizeUser(user: Record<string, unknown>): IUserResponse {
    return {
      id: user._id as string,
      firstName: user.firstName as string,
      lastName: user.lastName as string,
      email: user.email as string,
      role: user.role as IUserResponse['role'],
      isActive: user.isActive as boolean,
      isEmailVerified: user.isEmailVerified as boolean,
      avatar: user.avatar as string | undefined,
      phone: user.phone as string | undefined,
      department: user.department as string | undefined,
      position: user.position as string | undefined,
      lastLoginAt: user.lastLoginAt as Date | undefined,
      createdAt: user.createdAt as Date,
      updatedAt: user.updatedAt as Date,
    };
  }

  async createUser(data: CreateUserDto): Promise<IUserResponse> {
    const existingUser = await UserRepository.findByEmail(data.email);
    if (existingUser) {
      throw new ConflictError('A user with this email already exists');
    }

    const hashedPassword = await argon2.hash(data.password);
    const user = await UserRepository.create({
      ...data,
      password: hashedPassword,
    });

    logger.info(`User created: ${user.email} (${user.role})`);
    return this.sanitizeUser(user.toObject());
  }

  async getUserById(id: string): Promise<IUserResponse> {
    const user = await UserRepository.findById(id);
    if (!user) {
      throw new NotFoundError('User not found');
    }
    return this.sanitizeUser(user.toObject());
  }

  async updateUser(id: string, data: UpdateUserDto, updaterId: string): Promise<IUserResponse> {
    const user = await UserRepository.findById(id);
    if (!user) {
      throw new NotFoundError('User not found');
    }

    if (data.email && data.email !== user.email) {
      const existingUser = await UserRepository.findByEmail(data.email);
      if (existingUser) {
        throw new ConflictError('A user with this email already exists');
      }
    }

    const updatedUser = await UserRepository.update(id, { ...data, updatedBy: updaterId } as any);
    if (!updatedUser) {
      throw new NotFoundError('User not found after update');
    }

    logger.info(`User updated: ${updatedUser.email}`);
    return this.sanitizeUser(updatedUser.toObject());
  }

  async deleteUser(id: string, deletedBy: string): Promise<void> {
    const user = await UserRepository.findById(id);
    if (!user) {
      throw new NotFoundError('User not found');
    }

    await UserRepository.softDelete(id, deletedBy);
    logger.info(`User soft deleted: ${user.email}`);
  }

  async restoreUser(id: string): Promise<IUserResponse> {
    const user = await UserRepository.restore(id);
    if (!user) {
      throw new NotFoundError('User not found');
    }

    logger.info(`User restored: ${user.email}`);
    return this.sanitizeUser(user.toObject());
  }

  async listUsers(
    filter: Record<string, unknown> = {},
    skip: number = 0,
    limit: number = 20,
    sort: Record<string, 1 | -1> = { createdAt: -1 }
  ): Promise<{ users: IUserResponse[]; total: number }> {
    const { users, total } = await UserRepository.findAll(filter as any, skip, limit, sort);
    return {
      users: users.map((u) => this.sanitizeUser(u.toObject())),
      total,
    };
  }

  async verifyPassword(plainPassword: string, hashedPassword: string): Promise<boolean> {
    try {
      return await argon2.verify(hashedPassword, plainPassword);
    } catch {
      throw new BadRequestError('Password verification failed');
    }
  }

  async updateLastLogin(id: string): Promise<void> {
    await UserRepository.updateLastLogin(id);
  }
}

export default new UserService();
