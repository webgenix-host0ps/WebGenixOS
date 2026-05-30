import Workflow, { IWorkflowDocument } from './schema';
import { CreateWorkflowDto, UpdateWorkflowDto } from './types';
import { FilterQuery } from 'mongoose';

class WorkflowRepository {
  async create(data: CreateWorkflowDto & { createdBy: string }): Promise<IWorkflowDocument> {
    const workflow = new Workflow(data);
    return workflow.save();
  }

  async findById(id: string): Promise<IWorkflowDocument | null> {
    return Workflow.findById(id)
      .populate('project', 'name')
      .populate('createdBy', 'firstName lastName email avatar')
      .exec();
  }

  async update(id: string, data: UpdateWorkflowDto & { updatedBy?: string }): Promise<IWorkflowDocument | null> {
    return Workflow.findByIdAndUpdate(
      id,
      { $set: { ...data, updatedBy: data.updatedBy } },
      { new: true, runValidators: true }
    )
      .populate('project', 'name')
      .exec();
  }

  async softDelete(id: string, deletedBy: string): Promise<IWorkflowDocument | null> {
    return Workflow.findByIdAndUpdate(
      id,
      { $set: { isDeleted: true, deletedAt: new Date(), deletedBy } },
      { new: true }
    ).exec();
  }

  async findAll(
    filter: FilterQuery<IWorkflowDocument> = {},
    skip: number = 0,
    limit: number = 20,
    sort: Record<string, 1 | -1> = { createdAt: -1 }
  ): Promise<{ workflows: IWorkflowDocument[]; total: number }> {
    const query = { isDeleted: false, ...filter };
    const [workflows, total] = await Promise.all([
      Workflow.find(query)
        .populate('project', 'name')
        .populate('createdBy', 'firstName lastName email avatar')
        .sort(sort)
        .skip(skip)
        .limit(limit)
        .exec(),
      Workflow.countDocuments(query).exec(),
    ]);
    return { workflows, total };
  }

  async findByProject(projectId: string): Promise<IWorkflowDocument[]> {
    return Workflow.find({ project: projectId, isDeleted: false })
      .populate('project', 'name')
      .sort({ createdAt: -1 })
      .exec();
  }

  async setActive(id: string, projectId: string): Promise<IWorkflowDocument | null> {
    await Workflow.updateMany(
      { project: projectId, _id: { $ne: id }, isDeleted: false },
      { $set: { isActive: false } }
    ).exec();

    return Workflow.findByIdAndUpdate(
      id,
      { $set: { isActive: true } },
      { new: true }
    )
      .populate('project', 'name')
      .exec();
  }
}

export default new WorkflowRepository();
