import { Response } from 'express';
import TaskService from './service';
import { asyncHandler } from '@utils/asyncHandler';
import { sendSuccess, sendCreated, sendPaginated } from '@utils/response';
import { parsePaginationParams } from '@utils/pagination';
import { AuthRequest } from '@middleware/auth';

export const getTasks = asyncHandler(async (req: AuthRequest, res: Response) => {
  const { page, limit, sort, order } = parsePaginationParams(req.query);
  const filter: Record<string, unknown> = {};

  if (req.query.status) filter.status = req.query.status;
  if (req.query.priority) filter.priority = req.query.priority;
  if (req.query.issueType) filter.issueType = req.query.issueType;
  if (req.query.project) filter.project = req.query.project;
  if (req.query.assignee) filter.assignees = req.query.assignee;
  if (req.query.sprint) filter.sprint = req.query.sprint;
  if (req.query.search) {
    filter.$text = { $search: req.query.search as string };
  }

  const sortObj: Record<string, 1 | -1> = { [sort]: order === 'asc' ? 1 : -1 };
  const skip = (page - 1) * limit;

  const result = await TaskService.listTasks(
    filter, skip, limit, sortObj,
    req.user?.id, req.user?.role
  );
  sendPaginated(res, result.tasks, result.total, page, limit);
});

export const getTaskById = asyncHandler(async (req: AuthRequest, res: Response) => {
  const task = await TaskService.getTaskById(req.params.id);
  sendSuccess(res, task);
});

export const createTask = asyncHandler(async (req: AuthRequest, res: Response) => {
  const task = await TaskService.createTask(req.body, req.user!.id);
  sendCreated(res, task, 'Task created successfully');
});

export const updateTask = asyncHandler(async (req: AuthRequest, res: Response) => {
  const task = await TaskService.updateTask(req.params.id, req.body, req.user!.id);
  sendSuccess(res, task, 'Task updated successfully');
});

export const deleteTask = asyncHandler(async (req: AuthRequest, res: Response) => {
  await TaskService.deleteTask(req.params.id, req.user!.id);
  sendSuccess(res, null, 'Task deleted successfully');
});

export const addComment = asyncHandler(async (req: AuthRequest, res: Response) => {
  const task = await TaskService.addComment(req.params.id, req.body, req.user!.id);
  sendSuccess(res, task, 'Comment added successfully');
});

export const claimTask = asyncHandler(async (req: AuthRequest, res: Response) => {
  const task = await TaskService.claimTask(req.params.id, req.user!.id);
  sendSuccess(res, task, 'Task claimed successfully');
});

export const updateTaskStatus = asyncHandler(async (req: AuthRequest, res: Response) => {
  const task = await TaskService.updateTaskStatus(req.params.id, req.body.status, req.user!.id);
  sendSuccess(res, task, 'Task status updated');
});

export const getUserTasks = asyncHandler(async (req: AuthRequest, res: Response) => {
  const status = req.query.status as string | undefined;
  const tasks = await TaskService.getUserTasks(req.user!.id, status);
  sendSuccess(res, tasks);
});

export const getProjectTasks = asyncHandler(async (req: AuthRequest, res: Response) => {
  const tasks = await TaskService.getProjectTasks(req.params.projectId);
  sendSuccess(res, tasks);
});

export const addWatcher = asyncHandler(async (req: AuthRequest, res: Response) => {
  const task = await TaskService.addWatcher(req.params.id, req.user!.id);
  sendSuccess(res, task, 'Watching task');
});

export const unassignSelf = asyncHandler(async (req: AuthRequest, res: Response) => {
  const task = await TaskService.removeAssignee(req.params.id, req.user!.id);
  sendSuccess(res, task, 'Unassigned successfully');
});

export const logWork = asyncHandler(async (req: AuthRequest, res: Response) => {
  const task = await TaskService.logWork(req.params.id, req.body, req.user!.id);
  sendSuccess(res, task, 'Work logged successfully');
});

export const bulkUpdate = asyncHandler(async (req: AuthRequest, res: Response) => {
  const count = await TaskService.bulkUpdate(req.body.taskIds, req.body.data, req.user!.id);
  sendSuccess(res, { modifiedCount: count }, `${count} tasks updated`);
});

export const bulkDelete = asyncHandler(async (req: AuthRequest, res: Response) => {
  const count = await TaskService.bulkDelete(req.body.taskIds, req.user!.id);
  sendSuccess(res, { deletedCount: count }, `${count} tasks deleted`);
});

export const bulkTransition = asyncHandler(async (req: AuthRequest, res: Response) => {
  const count = await TaskService.bulkTransition(req.body.taskIds, req.body.status, req.user!.id);
  sendSuccess(res, { transitionedCount: count }, `${count} tasks transitioned to ${req.body.status}`);
});

export const getKanbanBoard = asyncHandler(async (req: AuthRequest, res: Response) => {
  const projectId = req.query.project as string | undefined;
  const sprintId = req.query.sprint as string | undefined;
  const board = await TaskService.getKanbanBoard(projectId, sprintId);
  sendSuccess(res, board);
});

export const getRoadmap = asyncHandler(async (req: AuthRequest, res: Response) => {
  const projectId = req.query.project as string | undefined;
  const roadmap = await TaskService.getRoadmap(projectId);
  sendSuccess(res, roadmap);
});

export const getCalendarTasks = asyncHandler(async (req: AuthRequest, res: Response) => {
  const startDate = new Date(req.query.start as string);
  const endDate = new Date(req.query.end as string);
  const tasks = await TaskService.getCalendarTasks(startDate, endDate, req.user?.id);
  sendSuccess(res, tasks);
});

export const searchJQL = asyncHandler(async (req: AuthRequest, res: Response) => {
  const jql = req.query.jql as string;
  const tasks = await TaskService.searchTasksJQL(jql, req.user?.id, req.user?.role);
  sendSuccess(res, tasks);
});

export const getTaskAnalytics = asyncHandler(async (req: AuthRequest, res: Response) => {
  const userId = req.query.userId as string | undefined;
  const analytics = await TaskService.getTaskAnalytics(userId);
  sendSuccess(res, analytics);
});
