import { Response } from 'express';
import SprintService from './service';
import { asyncHandler } from '@utils/asyncHandler';
import { sendSuccess, sendCreated, sendPaginated } from '@utils/response';
import { parsePaginationParams } from '@utils/pagination';
import { AuthRequest } from '@middleware/auth';

export const getSprints = asyncHandler(async (req: AuthRequest, res: Response) => {
  const { page, limit, sort, order } = parsePaginationParams(req.query);
  const filter: Record<string, unknown> = {};

  if (req.query.status) filter.status = req.query.status;
  if (req.query.project) filter.project = req.query.project;

  const sortObj: Record<string, 1 | -1> = { [sort]: order === 'asc' ? 1 : -1 };
  const skip = (page - 1) * limit;

  const result = await SprintService.list(filter, skip, limit, sortObj);
  sendPaginated(res, result.sprints, result.total, page, limit);
});

export const getSprintById = asyncHandler(async (req: AuthRequest, res: Response) => {
  const sprint = await SprintService.getById(req.params.id);
  sendSuccess(res, sprint);
});

export const createSprint = asyncHandler(async (req: AuthRequest, res: Response) => {
  const sprint = await SprintService.create(req.body, req.user!.id);
  sendCreated(res, sprint, 'Sprint created successfully');
});

export const updateSprint = asyncHandler(async (req: AuthRequest, res: Response) => {
  const sprint = await SprintService.update(req.params.id, req.body, req.user!.id);
  sendSuccess(res, sprint, 'Sprint updated successfully');
});

export const deleteSprint = asyncHandler(async (req: AuthRequest, res: Response) => {
  await SprintService.delete(req.params.id, req.user!.id);
  sendSuccess(res, null, 'Sprint deleted successfully');
});

export const getProjectSprints = asyncHandler(async (req: AuthRequest, res: Response) => {
  const sprints = await SprintService.getByProject(req.params.projectId);
  sendSuccess(res, sprints);
});

export const getActiveSprint = asyncHandler(async (req: AuthRequest, res: Response) => {
  const sprint = await SprintService.getActive(req.params.projectId);
  sendSuccess(res, sprint);
});

export const completeSprint = asyncHandler(async (req: AuthRequest, res: Response) => {
  const sprint = await SprintService.completeSprint(req.params.id);
  sendSuccess(res, sprint, 'Sprint completed successfully');
});
