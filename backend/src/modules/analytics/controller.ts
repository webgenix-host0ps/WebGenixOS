import { Response } from 'express';
import AnalyticsService from './service';
import { asyncHandler } from '@utils/asyncHandler';
import { sendSuccess } from '@utils/response';
import { AuthRequest } from '@middleware/auth';

export const getDashboardMetrics = asyncHandler(async (_req: AuthRequest, res: Response) => {
  const metrics = await AnalyticsService.getDashboardMetrics();
  sendSuccess(res, metrics);
});

export const getTeamPerformance = asyncHandler(async (req: AuthRequest, res: Response) => {
  const performance = await AnalyticsService.getTeamPerformance(req.user?.id);
  sendSuccess(res, performance);
});

export const getWorkloadDistribution = asyncHandler(async (_req: AuthRequest, res: Response) => {
  const workload = await AnalyticsService.getWorkloadDistribution();
  sendSuccess(res, workload);
});
