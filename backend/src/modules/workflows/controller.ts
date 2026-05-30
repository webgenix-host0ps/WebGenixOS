import { Response } from 'express';
import WorkflowService from './service';
import { asyncHandler } from '@utils/asyncHandler';
import { sendSuccess, sendCreated, sendPaginated } from '@utils/response';
import { parsePaginationParams } from '@utils/pagination';
import { AuthRequest } from '@middleware/auth';

export const getWorkflows = asyncHandler(async (req: AuthRequest, res: Response) => {
  const { page, limit, sort, order } = parsePaginationParams(req.query);
  const filter: Record<string, unknown> = {};

  if (req.query.project) filter.project = req.query.project;
  if (req.query.isActive) filter.isActive = req.query.isActive === 'true';

  const sortObj: Record<string, 1 | -1> = { [sort]: order === 'asc' ? 1 : -1 };
  const skip = (page - 1) * limit;

  const result = await WorkflowService.list(filter, skip, limit, sortObj);
  sendPaginated(res, result.workflows, result.total, page, limit);
});

export const getWorkflowById = asyncHandler(async (req: AuthRequest, res: Response) => {
  const workflow = await WorkflowService.getById(req.params.id);
  sendSuccess(res, workflow);
});

export const createWorkflow = asyncHandler(async (req: AuthRequest, res: Response) => {
  const workflow = await WorkflowService.create(req.body, req.user!.id);
  sendCreated(res, workflow, 'Workflow created successfully');
});

export const updateWorkflow = asyncHandler(async (req: AuthRequest, res: Response) => {
  const workflow = await WorkflowService.update(req.params.id, req.body, req.user!.id);
  sendSuccess(res, workflow, 'Workflow updated successfully');
});

export const deleteWorkflow = asyncHandler(async (req: AuthRequest, res: Response) => {
  await WorkflowService.delete(req.params.id, req.user!.id);
  sendSuccess(res, null, 'Workflow deleted successfully');
});

export const getActiveWorkflow = asyncHandler(async (req: AuthRequest, res: Response) => {
  const workflow = await WorkflowService.getActiveWorkflow(req.params.projectId);
  if (!workflow) {
    sendSuccess(res, null, 'No active workflow found for this project');
    return;
  }
  sendSuccess(res, workflow);
});
