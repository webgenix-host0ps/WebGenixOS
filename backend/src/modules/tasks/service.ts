import TaskRepository from './repository';
import { CreateTaskDto, UpdateTaskDto, AddCommentDto, ITask, LogWorkDto } from './types';
import { NotFoundError, BadRequestError } from '@utils/errors';
import logger from '@utils/logger';
import WorkflowService from '@modules/workflows/service';

class TaskService {
  private sanitizeTask(task: Record<string, unknown>): ITask {
    return {
      _id: task._id as string,
      title: task.title as string,
      description: task.description as string | undefined,
      issueType: task.issueType as ITask['issueType'],
      status: task.status as ITask['status'],
      priority: task.priority as ITask['priority'],
      storyPoints: task.storyPoints as number | undefined,
      sprint: task.sprint as string | undefined,
      project: task.project as string | undefined,
      assignees: task.assignees as string[],
      createdBy: (task.createdBy as string) || '',
      updatedBy: task.updatedBy as string | undefined,
      dueDate: task.dueDate as Date | undefined,
      originalEstimate: task.originalEstimate as number | undefined,
      estimatedHours: task.estimatedHours as number | undefined,
      actualHours: task.actualHours as number | undefined,
      remainingEstimate: task.remainingEstimate as number | undefined,
      tags: task.tags as string[],
      labels: task.labels as string[],
      checklists: task.checklists as ITask['checklists'],
      comments: task.comments as ITask['comments'],
      dependencies: task.dependencies as ITask['dependencies'],
      subtasks: task.subtasks as ITask['subtasks'],
      watchers: task.watchers as string[],
      worklogs: task.worklogs as ITask['worklogs'],
      isRecurring: task.isRecurring as boolean,
      recurringPattern: task.recurringPattern as string | undefined,
      parentTask: task.parentTask as string | undefined,
      epicLink: task.epicLink as string | undefined,
      completedAt: task.completedAt as Date | undefined,
      createdAt: task.createdAt as Date,
      updatedAt: task.updatedAt as Date,
      isDeleted: task.isDeleted as boolean,
    };
  }

  async createTask(data: CreateTaskDto, userId: string): Promise<ITask> {
    const task = await TaskRepository.create({ ...data, createdBy: userId });
    logger.info(`Task created: ${task.title}`);
    return this.sanitizeTask(task.toObject());
  }

  async getTaskById(id: string): Promise<ITask> {
    const task = await TaskRepository.findById(id);
    if (!task) throw new NotFoundError('Task not found');
    return this.sanitizeTask(task.toObject());
  }

  async updateTask(id: string, data: UpdateTaskDto, userId: string): Promise<ITask> {
    const task = await TaskRepository.findById(id);
    if (!task) throw new NotFoundError('Task not found');

    const updated = await TaskRepository.update(id, { ...data, updatedBy: userId });
    if (!updated) throw new NotFoundError('Task not found after update');

    logger.info(`Task updated: ${updated.title}`);
    return this.sanitizeTask(updated.toObject());
  }

  async deleteTask(id: string, userId: string): Promise<void> {
    const task = await TaskRepository.findById(id);
    if (!task) throw new NotFoundError('Task not found');
    await TaskRepository.softDelete(id, userId);
    logger.info(`Task soft deleted: ${task.title}`);
  }

  async listTasks(
    filter: Record<string, unknown> = {},
    skip: number = 0,
    limit: number = 20,
    sort: Record<string, 1 | -1> = { createdAt: -1 },
    userId?: string,
    userRole?: string
  ): Promise<{ tasks: ITask[]; total: number }> {
    const query: Record<string, unknown> = { ...filter };
    if (userId && userRole === 'employee') {
      query.$or = [{ assignees: userId }, { createdBy: userId }, { watchers: userId }];
    }

    const { tasks, total } = await TaskRepository.findAll(query as any, skip, limit, sort);
    return {
      tasks: tasks.map((t) => this.sanitizeTask(t.toObject())),
      total,
    };
  }

  async addComment(taskId: string, data: AddCommentDto, userId: string): Promise<ITask> {
    const task = await TaskRepository.findById(taskId);
    if (!task) throw new NotFoundError('Task not found');

    const updated = await TaskRepository.addComment(taskId, { ...data, userId });
    if (!updated) throw new NotFoundError('Task not found');

    return this.sanitizeTask(updated.toObject());
  }

  async claimTask(taskId: string, userId: string): Promise<ITask> {
    const task = await TaskRepository.findById(taskId);
    if (!task) throw new NotFoundError('Task not found');

    const updated = await TaskRepository.claimTask(taskId, userId);
    if (!updated) throw new NotFoundError('Task not found');

    logger.info(`Task claimed: ${updated.title} by ${userId}`);
    return this.sanitizeTask(updated.toObject());
  }

  async updateTaskStatus(taskId: string, status: string, userId: string): Promise<ITask> {
    const task = await TaskRepository.findById(taskId);
    if (!task) throw new NotFoundError('Task not found');

    const workflow = await WorkflowService.getActiveWorkflow(task.project?.toString() || '');
    if (workflow) {
      const valid = workflow.transitions.some(
        (t: any) => t.from === task.status && t.to === status
      );
      if (!valid) {
        const allowed = workflow.transitions
          .filter((t: any) => t.from === task.status)
          .map((t: any) => t.to);
        throw new BadRequestError(
          `Invalid transition: ${task.status} -> ${status}. Allowed: ${allowed.join(', ')}`
        );
      }
    }

    const updated = await TaskRepository.updateStatus(taskId, status, userId);
    if (!updated) throw new NotFoundError('Task not found');

    logger.info(`Task status updated: ${updated.title} -> ${status}`);
    return this.sanitizeTask(updated.toObject());
  }

  async getUserTasks(userId: string, status?: string): Promise<ITask[]> {
    const tasks = await TaskRepository.getUserTasks(userId, status);
    return tasks.map((t) => this.sanitizeTask(t.toObject()));
  }

  async getProjectTasks(projectId: string): Promise<ITask[]> {
    const tasks = await TaskRepository.getTasksByProject(projectId);
    return tasks.map((t) => this.sanitizeTask(t.toObject()));
  }

  async removeAssignee(taskId: string, userId: string): Promise<ITask> {
    const task = await TaskRepository.findById(taskId);
    if (!task) throw new NotFoundError('Task not found');

    const updated = await TaskRepository.removeAssignee(taskId, userId);
    if (!updated) throw new NotFoundError('Task not found');

    return this.sanitizeTask(updated.toObject());
  }

  async addWatcher(taskId: string, userId: string): Promise<ITask> {
    const task = await TaskRepository.findById(taskId);
    if (!task) throw new NotFoundError('Task not found');

    const updated = await TaskRepository.addWatcher(taskId, userId);
    if (!updated) throw new NotFoundError('Task not found');

    return this.sanitizeTask(updated.toObject());
  }

  async logWork(taskId: string, data: LogWorkDto, userId: string): Promise<ITask> {
    const task = await TaskRepository.findById(taskId);
    if (!task) throw new NotFoundError('Task not found');

    const updated = await TaskRepository.logWork(taskId, {
      userId,
      description: data.description,
      hours: data.hours,
      date: data.date ? new Date(data.date) : new Date(),
    });
    if (!updated) throw new NotFoundError('Task not found');

    return this.sanitizeTask(updated.toObject());
  }

  async bulkUpdate(taskIds: string[], data: Record<string, unknown>, userId: string): Promise<number> {
    const result = await TaskRepository.bulkUpdate(taskIds, { ...data, updatedBy: userId });
    logger.info(`Bulk updated ${result} tasks by ${userId}`);
    return result;
  }

  async bulkDelete(taskIds: string[], userId: string): Promise<number> {
    const result = await TaskRepository.bulkDelete(taskIds, userId);
    logger.info(`Bulk deleted ${result} tasks by ${userId}`);
    return result;
  }

  async bulkTransition(taskIds: string[], status: string, userId: string): Promise<number> {
    for (const id of taskIds) {
      await this.updateTaskStatus(id, status, userId);
    }
    return taskIds.length;
  }

  async getKanbanBoard(projectId?: string, sprintId?: string): Promise<Record<string, ITask[]>> {
    const board = await TaskRepository.getKanbanBoard(projectId, sprintId);
    const sanitized: Record<string, ITask[]> = {};
    for (const [status, tasks] of Object.entries(board)) {
      sanitized[status] = tasks.map((t) => this.sanitizeTask(t.toObject()));
    }
    return sanitized;
  }

  async getRoadmap(projectId?: string): Promise<any[]> {
    return TaskRepository.getRoadmap(projectId);
  }

  async getCalendarTasks(startDate: Date, endDate: Date, userId?: string): Promise<ITask[]> {
    const tasks = await TaskRepository.getCalendarTasks(startDate, endDate, userId);
    return tasks.map((t) => this.sanitizeTask(t.toObject()));
  }

  async searchTasksJQL(jql: string, userId?: string, userRole?: string): Promise<ITask[]> {
    const tasks = await TaskRepository.searchJQL(jql, userId, userRole);
    return tasks.map((t) => this.sanitizeTask(t.toObject()));
  }

  async getTaskAnalytics(userId?: string): Promise<Record<string, unknown>> {
    return TaskRepository.getTaskAnalytics(userId);
  }
}

export default new TaskService();
