import { Response } from 'express';
import ProjectService from './service';
import { asyncHandler } from '@utils/asyncHandler';
import { sendSuccess, sendCreated, sendPaginated } from '@utils/response';
import { parsePaginationParams } from '@utils/pagination';
import { AuthRequest } from '@middleware/auth';

export const getProjects = asyncHandler(async (req: AuthRequest, res: Response) => {
  const { page, limit, sort, order } = parsePaginationParams(req.query);
  const filter: Record<string, unknown> = {};

  if (req.query.status) filter.status = req.query.status;
  if (req.query.search) {
    filter.$text = { $search: req.query.search as string };
  }

  const sortObj: Record<string, 1 | -1> = { [sort]: order === 'asc' ? 1 : -1 };
  const skip = (page - 1) * limit;

  const result = await ProjectService.listProjects(
    filter,
    skip,
    limit,
    sortObj,
    req.user?.id,
    req.user?.role
  );
  sendPaginated(res, result.projects, result.total, page, limit);
});

export const getProjectById = asyncHandler(async (req: AuthRequest, res: Response) => {
  const project = await ProjectService.getProjectById(req.params.id);
  sendSuccess(res, project);
});

export const createProject = asyncHandler(async (req: AuthRequest, res: Response) => {
  const project = await ProjectService.createProject(req.body, req.user!.id);
  sendCreated(res, project, 'Project created successfully');
});

export const updateProject = asyncHandler(async (req: AuthRequest, res: Response) => {
  const project = await ProjectService.updateProject(req.params.id, req.body, req.user!.id);
  sendSuccess(res, project, 'Project updated successfully');
});

export const archiveProject = asyncHandler(async (req: AuthRequest, res: Response) => {
  const project = await ProjectService.archiveProject(req.params.id, req.user!.id);
  sendSuccess(res, project, 'Project archived successfully');
});

export const deleteProject = asyncHandler(async (req: AuthRequest, res: Response) => {
  await ProjectService.deleteProject(req.params.id, req.user!.id);
  sendSuccess(res, null, 'Project deleted successfully');
});

export const addMember = asyncHandler(async (req: AuthRequest, res: Response) => {
  const project = await ProjectService.addMember(req.params.id, req.body, req.user!.id);
  sendSuccess(res, project, 'Member added successfully');
});

export const removeMember = asyncHandler(async (req: AuthRequest, res: Response) => {
  const project = await ProjectService.removeMember(req.params.id, req.params.memberId, req.user!.id);
  sendSuccess(res, project, 'Member removed successfully');
});

export const addMilestone = asyncHandler(async (req: AuthRequest, res: Response) => {
  const project = await ProjectService.addMilestone(req.params.id, req.body, req.user!.id);
  sendSuccess(res, project, 'Milestone added successfully');
});

export const getUserProjects = asyncHandler(async (req: AuthRequest, res: Response) => {
  const projects = await ProjectService.getUserProjects(req.user!.id);
  sendSuccess(res, projects);
});

export const getProjectStats = asyncHandler(async (_req: AuthRequest, res: Response) => {
  const stats = await ProjectService.getProjectStats();
  sendSuccess(res, stats);
});
