import { Response } from 'express';
import ReportService from './service';
import { asyncHandler } from '@utils/asyncHandler';
import { sendSuccess, sendCreated, sendPaginated } from '@utils/response';
import { parsePaginationParams } from '@utils/pagination';
import { AuthRequest } from '@middleware/auth';

export const getReports = asyncHandler(async (req: AuthRequest, res: Response) => {
  const { page, limit, sort, order } = parsePaginationParams(req.query);
  const filter: Record<string, unknown> = {};

  if (req.query.type) filter.type = req.query.type;
  if (req.query.status) filter.status = req.query.status;
  if (req.query.userId) filter.userId = req.query.userId;

  const sortObj: Record<string, 1 | -1> = { [sort]: order === 'asc' ? 1 : -1 };
  const skip = (page - 1) * limit;

  const result = await ReportService.listReports(filter, skip, limit, sortObj, req.user?.id, req.user?.role);
  sendPaginated(res, result.reports, result.total, page, limit);
});

export const getReportById = asyncHandler(async (req: AuthRequest, res: Response) => {
  const report = await ReportService.getReportById(req.params.id);
  sendSuccess(res, report);
});

export const createReport = asyncHandler(async (req: AuthRequest, res: Response) => {
  const report = await ReportService.createReport(req.body, req.user!.id);
  sendCreated(res, report, 'Report created successfully');
});

export const updateReport = asyncHandler(async (req: AuthRequest, res: Response) => {
  const report = await ReportService.updateReport(req.params.id, req.body, req.user!.id);
  sendSuccess(res, report, 'Report updated successfully');
});

export const submitReport = asyncHandler(async (req: AuthRequest, res: Response) => {
  const report = await ReportService.submitReport(req.params.id, req.user!.id);
  sendSuccess(res, report, 'Report submitted successfully');
});

export const approveReport = asyncHandler(async (req: AuthRequest, res: Response) => {
  const report = await ReportService.approveReport(req.params.id, req.user!.id);
  sendSuccess(res, report, 'Report approved');
});

export const rejectReport = asyncHandler(async (req: AuthRequest, res: Response) => {
  const report = await ReportService.rejectReport(req.params.id, req.user!.id, req.body.reason);
  sendSuccess(res, report, 'Report rejected');
});

export const getMyReports = asyncHandler(async (req: AuthRequest, res: Response) => {
  const { page, limit } = parsePaginationParams(req.query);
  const type = req.query.type as string | undefined;
  const result = await ReportService.getUserReports(req.user!.id, type, page, limit);
  sendPaginated(res, result.reports, result.total, page, limit);
});
