import SprintRepository from './repository';
import { CreateSprintDto, UpdateSprintDto, ISprint } from './types';
import { NotFoundError } from '@utils/errors';
import logger from '@utils/logger';

class SprintService {
  private sanitizeSprint(sprint: Record<string, unknown>): ISprint {
    return {
      _id: sprint._id as string,
      name: sprint.name as string,
      goal: sprint.goal as string | undefined,
      project: sprint.project as string,
      status: sprint.status as ISprint['status'],
      startDate: sprint.startDate as Date,
      endDate: sprint.endDate as Date,
      createdAt: sprint.createdAt as Date,
      updatedAt: sprint.updatedAt as Date,
      isDeleted: sprint.isDeleted as boolean,
    };
  }

  async create(data: CreateSprintDto, userId: string): Promise<ISprint> {
    const sprint = await SprintRepository.create({ ...data, createdBy: userId });
    logger.info(`Sprint created: ${sprint.name}`);
    return this.sanitizeSprint(sprint.toObject());
  }

  async update(id: string, data: UpdateSprintDto, userId: string): Promise<ISprint> {
    const sprint = await SprintRepository.findById(id);
    if (!sprint) throw new NotFoundError('Sprint not found');

    const updated = await SprintRepository.update(id, { ...data, updatedBy: userId });
    if (!updated) throw new NotFoundError('Sprint not found after update');

    logger.info(`Sprint updated: ${updated.name}`);
    return this.sanitizeSprint(updated.toObject());
  }

  async delete(id: string, userId: string): Promise<void> {
    const sprint = await SprintRepository.findById(id);
    if (!sprint) throw new NotFoundError('Sprint not found');
    await SprintRepository.softDelete(id, userId);
    logger.info(`Sprint soft deleted: ${sprint.name}`);
  }

  async getById(id: string): Promise<ISprint> {
    const sprint = await SprintRepository.findById(id);
    if (!sprint) throw new NotFoundError('Sprint not found');
    return this.sanitizeSprint(sprint.toObject());
  }

  async list(
    filter: Record<string, unknown> = {},
    skip: number = 0,
    limit: number = 20,
    sort: Record<string, 1 | -1> = { createdAt: -1 }
  ): Promise<{ sprints: ISprint[]; total: number }> {
    const { sprints, total } = await SprintRepository.findAll(filter, skip, limit, sort);
    return {
      sprints: sprints.map((s) => this.sanitizeSprint(s.toObject())),
      total,
    };
  }

  async getByProject(projectId: string): Promise<ISprint[]> {
    const sprints = await SprintRepository.getByProject(projectId);
    return sprints.map((s) => this.sanitizeSprint(s.toObject()));
  }

  async getActive(projectId: string): Promise<ISprint | null> {
    const sprint = await SprintRepository.getActiveSprint(projectId);
    if (!sprint) return null;
    return this.sanitizeSprint(sprint.toObject());
  }

  async completeSprint(id: string): Promise<ISprint> {
    const sprint = await SprintRepository.findById(id);
    if (!sprint) throw new NotFoundError('Sprint not found');

    const completed = await SprintRepository.completeSprint(id);
    if (!completed) throw new NotFoundError('Sprint not found after completion');

    logger.info(`Sprint completed: ${completed.name}`);
    return this.sanitizeSprint(completed.toObject());
  }
}

export default new SprintService();
