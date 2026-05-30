import Sprint, { ISprintDocument } from './schema';
import { CreateSprintDto, UpdateSprintDto } from './types';
import { FilterQuery } from 'mongoose';

class SprintRepository {
  async create(data: CreateSprintDto & { createdBy: string }): Promise<ISprintDocument> {
    const sprint = new Sprint(data);
    return sprint.save();
  }

  async findById(id: string): Promise<ISprintDocument | null> {
    return Sprint.findById(id)
      .populate('project', 'name key')
      .populate('createdBy', 'firstName lastName email')
      .exec();
  }

  async update(id: string, data: UpdateSprintDto & { updatedBy?: string }): Promise<ISprintDocument | null> {
    return Sprint.findByIdAndUpdate(
      id,
      { $set: data },
      { new: true, runValidators: true }
    )
      .populate('project', 'name key')
      .exec();
  }

  async softDelete(id: string, deletedBy: string): Promise<ISprintDocument | null> {
    return Sprint.findByIdAndUpdate(
      id,
      { $set: { isDeleted: true, deletedAt: new Date(), deletedBy } },
      { new: true }
    ).exec();
  }

  async findAll(
    filter: FilterQuery<ISprintDocument> = {},
    skip: number = 0,
    limit: number = 20,
    sort: Record<string, 1 | -1> = { createdAt: -1 }
  ): Promise<{ sprints: ISprintDocument[]; total: number }> {
    const query = { isDeleted: false, ...filter };
    const [sprints, total] = await Promise.all([
      Sprint.find(query)
        .populate('project', 'name key')
        .sort(sort)
        .skip(skip)
        .limit(limit)
        .exec(),
      Sprint.countDocuments(query).exec(),
    ]);
    return { sprints, total };
  }

  async getByProject(projectId: string): Promise<ISprintDocument[]> {
    return Sprint.find({ project: projectId, isDeleted: false })
      .populate('project', 'name key')
      .sort({ startDate: -1 })
      .exec();
  }

  async getActiveSprint(projectId: string): Promise<ISprintDocument | null> {
    return Sprint.findOne({
      project: projectId,
      status: 'active',
      isDeleted: false,
    })
      .populate('project', 'name key')
      .exec();
  }

  async completeSprint(id: string): Promise<ISprintDocument | null> {
    return Sprint.findByIdAndUpdate(
      id,
      { $set: { status: 'completed' } },
      { new: true }
    )
      .populate('project', 'name key')
      .exec();
  }
}

export default new SprintRepository();
