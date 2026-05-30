import { Response } from 'express';
import UserService from './service';
import { asyncHandler } from '@utils/asyncHandler';
import { sendSuccess, sendCreated, sendPaginated } from '@utils/response';
import { parsePaginationParams } from '@utils/pagination';
import { AuthRequest } from '@middleware/auth';

export const getUsers = asyncHandler(async (req: AuthRequest, res: Response) => {
  const { page, limit, sort, order } = parsePaginationParams(req.query);
  const filter: Record<string, unknown> = {};

  if (req.query.role) filter.role = req.query.role;
  if (req.query.isActive !== undefined) filter.isActive = req.query.isActive === 'true';
  if (req.query.search) {
    filter.$or = [
      { firstName: { $regex: req.query.search, $options: 'i' } },
      { lastName: { $regex: req.query.search, $options: 'i' } },
      { email: { $regex: req.query.search, $options: 'i' } },
    ];
  }

  const sortObj: Record<string, 1 | -1> = { [sort]: order === 'asc' ? 1 : -1 };
  const skip = (page - 1) * limit;

  const result = await UserService.listUsers(filter, skip, limit, sortObj);
  sendPaginated(res, result.users, result.total, page, limit);
});

export const getUserById = asyncHandler(async (req: AuthRequest, res: Response) => {
  const user = await UserService.getUserById(req.params.id);
  sendSuccess(res, user);
});

export const createUser = asyncHandler(async (req: AuthRequest, res: Response) => {
  const user = await UserService.createUser(req.body);
  sendCreated(res, user, 'User created successfully');
});

export const updateUser = asyncHandler(async (req: AuthRequest, res: Response) => {
  const user = await UserService.updateUser(req.params.id, req.body, req.user!.id);
  sendSuccess(res, user, 'User updated successfully');
});

export const deleteUser = asyncHandler(async (req: AuthRequest, res: Response) => {
  await UserService.deleteUser(req.params.id, req.user!.id);
  sendSuccess(res, null, 'User deleted successfully');
});

export const restoreUser = asyncHandler(async (req: AuthRequest, res: Response) => {
  const user = await UserService.restoreUser(req.params.id);
  sendSuccess(res, user, 'User restored successfully');
});

export const getProfile = asyncHandler(async (req: AuthRequest, res: Response) => {
  const user = await UserService.getUserById(req.user!.id);
  sendSuccess(res, user);
});

export const updateProfile = asyncHandler(async (req: AuthRequest, res: Response) => {
  const allowedFields = ['firstName', 'lastName', 'phone', 'avatar', 'position'];
  const updateData: Record<string, unknown> = {};
  for (const field of allowedFields) {
    if (req.body[field] !== undefined) {
      updateData[field] = req.body[field];
    }
  }
  const user = await UserService.updateUser(req.user!.id, updateData, req.user!.id);
  sendSuccess(res, user, 'Profile updated successfully');
});
