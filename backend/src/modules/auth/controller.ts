import { Request, Response } from 'express';
import AuthService from './service';
import { asyncHandler } from '@utils/asyncHandler';
import { sendSuccess, sendCreated } from '@utils/response';
import { AuthRequest } from '@middleware/auth';

export const register = asyncHandler(async (req: Request, res: Response) => {
  const deviceInfo = {
    userAgent: req.headers['user-agent'],
    ip: req.ip,
    platform: req.headers['sec-ch-ua-platform'] as string,
  };

  const result = await AuthService.register(req.body, deviceInfo);
  sendCreated(res, result, 'Registration successful');
});

export const login = asyncHandler(async (req: Request, res: Response) => {
  const deviceInfo = {
    userAgent: req.headers['user-agent'],
    ip: req.ip,
    platform: req.headers['sec-ch-ua-platform'] as string,
  };

  const result = await AuthService.login(req.body.email, req.body.password, deviceInfo);
  sendSuccess(res, result, 'Login successful');
});

export const refreshToken = asyncHandler(async (req: Request, res: Response) => {
  const deviceInfo = {
    userAgent: req.headers['user-agent'],
    ip: req.ip,
    platform: req.headers['sec-ch-ua-platform'] as string,
  };

  const tokens = await AuthService.refreshAccessToken(req.body.refreshToken, deviceInfo);
  sendSuccess(res, tokens, 'Token refreshed successfully');
});

export const logout = asyncHandler(async (req: AuthRequest, res: Response) => {
  const refreshToken = req.body.refreshToken;
  if (refreshToken) {
    await AuthService.logout(refreshToken);
  }
  sendSuccess(res, null, 'Logged out successfully');
});

export const logoutAll = asyncHandler(async (req: AuthRequest, res: Response) => {
  const sessionId = req.user?.sessionId;
  await AuthService.logoutAllSessions(req.user!.id, sessionId);
  sendSuccess(res, null, 'Logged out from all devices');
});

export const getSessions = asyncHandler(async (req: AuthRequest, res: Response) => {
  const sessions = await AuthService.getActiveSessions(req.user!.id);
  sendSuccess(res, sessions);
});

export const changePassword = asyncHandler(async (req: AuthRequest, res: Response) => {
  await AuthService.changePassword(
    req.user!.id,
    req.body.currentPassword,
    req.body.newPassword
  );
  sendSuccess(res, null, 'Password changed successfully');
});
