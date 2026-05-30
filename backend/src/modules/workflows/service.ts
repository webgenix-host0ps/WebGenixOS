import WorkflowRepository from './repository';
import { CreateWorkflowDto, UpdateWorkflowDto, IWorkflow } from './types';
import { NotFoundError } from '@utils/errors';
import logger from '@utils/logger';

class WorkflowService {
  private sanitize(workflow: Record<string, unknown>): IWorkflow {
    return {
      _id: workflow._id as string,
      name: workflow.name as string,
      description: workflow.description as string | undefined,
      project: workflow.project as string | undefined,
      isActive: workflow.isActive as boolean,
      transitions: workflow.transitions as IWorkflow['transitions'],
      createdAt: workflow.createdAt as Date,
      updatedAt: workflow.updatedAt as Date,
      isDeleted: workflow.isDeleted as boolean,
    };
  }

  async create(data: CreateWorkflowDto, userId: string): Promise<IWorkflow> {
    const workflow = await WorkflowRepository.create({ ...data, createdBy: userId });
    logger.info(`Workflow created: ${workflow.name}`);
    return this.sanitize(workflow.toObject());
  }

  async getById(id: string): Promise<IWorkflow> {
    const workflow = await WorkflowRepository.findById(id);
    if (!workflow) throw new NotFoundError('Workflow not found');
    return this.sanitize(workflow.toObject());
  }

  async update(id: string, data: UpdateWorkflowDto, userId: string): Promise<IWorkflow> {
    const workflow = await WorkflowRepository.findById(id);
    if (!workflow) throw new NotFoundError('Workflow not found');

    const updated = await WorkflowRepository.update(id, { ...data, updatedBy: userId });
    if (!updated) throw new NotFoundError('Workflow not found after update');

    logger.info(`Workflow updated: ${updated.name}`);
    return this.sanitize(updated.toObject());
  }

  async delete(id: string, userId: string): Promise<void> {
    const workflow = await WorkflowRepository.findById(id);
    if (!workflow) throw new NotFoundError('Workflow not found');
    await WorkflowRepository.softDelete(id, userId);
    logger.info(`Workflow soft deleted: ${workflow.name}`);
  }

  async list(
    filter: Record<string, unknown> = {},
    skip: number = 0,
    limit: number = 20,
    sort: Record<string, 1 | -1> = { createdAt: -1 }
  ): Promise<{ workflows: IWorkflow[]; total: number }> {
    const { workflows, total } = await WorkflowRepository.findAll(filter as any, skip, limit, sort);
    return {
      workflows: workflows.map((w) => this.sanitize(w.toObject())),
      total,
    };
  }

  async getActiveWorkflow(projectId: string): Promise<IWorkflow | null> {
    const workflows = await WorkflowRepository.findByProject(projectId);
    const active = workflows.find((w) => w.isActive);
    if (!active) return null;
    return this.sanitize(active.toObject());
  }
}

export default new WorkflowService();
