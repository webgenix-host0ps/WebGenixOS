import User, { IUserDocument } from './schema';
import { CreateUserDto, UpdateUserDto } from './types';
import { FilterQuery } from 'mongoose';

class UserRepository {
  async create(data: CreateUserDto): Promise<IUserDocument> {
    const user = new User(data);
    return user.save();
  }

  async findById(id: string): Promise<IUserDocument | null> {
    return User.findById(id).exec();
  }

  async findByIdWithPassword(id: string): Promise<IUserDocument | null> {
    return User.findById(id).select('+password').exec();
  }

  async findByEmail(email: string): Promise<IUserDocument | null> {
    return User.findOne({ email: email.toLowerCase() }).exec();
  }

  async findByEmailWithPassword(email: string): Promise<IUserDocument | null> {
    return User.findOne({ email: email.toLowerCase() }).select('+password').exec();
  }

  async update(id: string, data: UpdateUserDto): Promise<IUserDocument | null> {
    return User.findByIdAndUpdate(id, { $set: data }, { new: true, runValidators: true }).exec();
  }

  async softDelete(id: string, deletedBy: string): Promise<IUserDocument | null> {
    return User.findByIdAndUpdate(
      id,
      { $set: { isDeleted: true, deletedAt: new Date(), deletedBy } },
      { new: true }
    ).exec();
  }

  async restore(id: string): Promise<IUserDocument | null> {
    return User.findByIdAndUpdate(
      id,
      { $set: { isDeleted: false, deletedAt: null, deletedBy: null } },
      { new: true }
    ).exec();
  }

  async findAll(
    filter: FilterQuery<IUserDocument> = {},
    skip: number = 0,
    limit: number = 20,
    sort: Record<string, 1 | -1> = { createdAt: -1 }
  ): Promise<{ users: IUserDocument[]; total: number }> {
    const query = { isDeleted: false, ...filter };
    const [users, total] = await Promise.all([
      User.find(query).sort(sort).skip(skip).limit(limit).exec(),
      User.countDocuments(query).exec(),
    ]);
    return { users, total };
  }

  async updateLastLogin(id: string): Promise<void> {
    await User.findByIdAndUpdate(id, { $set: { lastLoginAt: new Date() } }).exec();
  }

  async countByRole(role: string): Promise<number> {
    return User.countDocuments({ role, isDeleted: false }).exec();
  }
}

export default new UserRepository();
