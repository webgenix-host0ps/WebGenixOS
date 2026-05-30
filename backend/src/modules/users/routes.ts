import { Router } from 'express';
import { authenticate, authorize } from '@middleware/auth';
import { validate } from '@middleware/validate';
import { auditLog } from '@middleware/auditLog';
import {
  getUsers,
  getUserById,
  createUser,
  updateUser,
  deleteUser,
  restoreUser,
  getProfile,
  updateProfile,
} from './controller';
import {
  createUserSchema,
  updateUserSchema,
  userQuerySchema,
} from './validator';

const router = Router();

router.get('/profile', authenticate, getProfile);
router.patch('/profile', authenticate, validate(updateUserSchema), updateProfile);

router.get('/', authenticate, authorize('director', 'manager'), validate(userQuerySchema, 'query'), getUsers);
router.get('/:id', authenticate, authorize('director', 'manager'), getUserById);
router.post('/', authenticate, authorize('director'), validate(createUserSchema), auditLog('CREATE_USER', 'user'), createUser);
router.put('/:id', authenticate, authorize('director'), validate(updateUserSchema), auditLog('UPDATE_USER', 'user'), updateUser);
router.delete('/:id', authenticate, authorize('director'), auditLog('DELETE_USER', 'user'), deleteUser);
router.post('/:id/restore', authenticate, authorize('director'), auditLog('RESTORE_USER', 'user'), restoreUser);

export default router;
