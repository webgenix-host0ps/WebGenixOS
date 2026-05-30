import { Router } from 'express';
import { authenticate } from '@middleware/auth';
import { validate } from '@middleware/validate';
import { authRateLimiter } from '@middleware/rateLimiter';
import {
  register,
  login,
  refreshToken,
  logout,
  logoutAll,
  getSessions,
  changePassword,
} from './controller';
import {
  registerSchema,
  loginSchema,
  refreshTokenSchema,
  changePasswordSchema,
} from './validator';

const router = Router();

router.post('/register', authRateLimiter, validate(registerSchema), register);
router.post('/login', authRateLimiter, validate(loginSchema), login);
router.post('/refresh-token', validate(refreshTokenSchema), refreshToken);
router.post('/logout', authenticate, logout);
router.post('/logout-all', authenticate, logoutAll);
router.get('/sessions', authenticate, getSessions);
router.post('/change-password', authenticate, validate(changePasswordSchema), changePassword);

export default router;
