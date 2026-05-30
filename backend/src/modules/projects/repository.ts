import Project, { IProjectDocument } from './schema';
import { CreateProjectDto, UpdateProjectDto, AddMemberDto, MilestoneDto } from './types';
import { FilterQuery } from 'mongoose';
import { ProjectStatus } from './types';

class ProjectRepository {
  async create(data: CreateProjectDto & { createdBy: string }): Promise<IProjectDocument> {
    const project = new Project({
      ...data,
      members: [{ user: data.createdBy, role: 'owner' }],
    });
    return project.save();
  }

  async findById(id: string): Promise<IProjectDocument | null> {
    return Project.findById(id).populate('members.user', 'firstName lastName email avatar').exec();
  }

  async update(id: string, data: UpdateProjectDto & { updatedBy?: string }): Promise<IProjectDocument | null> {
    return Project.findByIdAndUpdate(
      id,
      { $set: { ...data, updatedBy: data.updatedBy } },
      { new: true, runValidators: true }
    ).populate('members.user', 'firstName lastName email avatar').exec();
  }

  async softDelete(id: string, deletedBy: string): Promise<IProjectDocument | null> {
    return Project.findByIdAndUpdate(
      id,
      { $set: { isDeleted: true, deletedAt: new Date(), deletedBy } },
      { new: true }
    ).exec();
  }

  async findAll(
    filter: FilterQuery<IProjectDocument> = {},
    skip: number = 0,
    limit: number = 20,
    sort: Record<string, 1 | -1> = { createdAt: -1 }
  ): Promise<{ projects: IProjectDocument[]; total: number }> {
    const query = { isDeleted: false, ...filter };
    const [projects, total] = await Promise.all([
      Project.find(query)
        .populate('members.user', 'firstName lastName email avatar')
        .sort(sort)
        .skip(skip)
        .limit(limit)
        .exec(),
      Project.countDocuments(query).exec(),
    ]);
    return { projects, total };
  }

  async addMember(projectId: string, memberData: AddMemberDto): Promise<IProjectDocument | null> {
    return Project.findByIdAndUpdate(
      projectId,
      {
        $push: {
          members: { user: memberData.userId, role: memberData.role || 'member', joinedAt: new Date() },
        },
      },
      { new: true }
    ).populate('members.user', 'firstName lastName email avatar').exec();
  }

  async removeMember(projectId: string, userId: string): Promise<IProjectDocument | null> {
    return Project.findByIdAndUpdate(
      projectId,
      { $pull: { members: { user: userId } } },
      { new: true }
    ).populate('members.user', 'firstName lastName email avatar').exec();
  }

  async addActivityLog(
    projectId: string,
    log: { action: string; userId: string; description: string; metadata?: Record<string, unknown> }
  ): Promise<void> {
    await Project.findByIdAndUpdate(projectId, {
      $push: { activityLogs: { ...log, createdAt: new Date() } },
    }).exec();
  }

  async addMilestone(projectId: string, milestone: MilestoneDto): Promise<IProjectDocument | null> {
    return Project.findByIdAndUpdate(
      projectId,
      { $push: { milestones: { ...milestone, status: 'pending' } } },
      { new: true }
    ).exec();
  }

  async updateMilestone(
    projectId: string,
    milestoneId: string,
    data: Partial<MilestoneDto & { status: string; completedAt?: Date }>
  ): Promise<IProjectDocument | null> {
    const updateData: Record<string, unknown> = {};
    for (const [key, value] of Object.entries(data)) {
      updateData[`milestones.$.${key}`] = value;
    }
    return Project.findOneAndUpdate(
      { _id: projectId, 'milestones._id': milestoneId },
      { $set: updateData },
      { new: true }
    ).exec();
  }

  async getProjectStats(): Promise<Record<ProjectStatus, number>> {
    const stats = await Project.aggregate([
      { $match: { isDeleted: false } },
      { $group: { _id: '$status', count: { $sum: 1 } } },
    ]).exec();

    const result: Record<string, number> = {
      planning: 0,
      active: 0,
      on_hold: 0,
      completed: 0,
      archived: 0,
    };

    stats.forEach((s: { _id: string; count: number }) => {
      result[s._id] = s.count;
    });

    return result as Record<ProjectStatus, number>;
  }

  async getUserProjects(userId: string): Promise<IProjectDocument[]> {
    return Project.find({
      'members.user': userId,
      isDeleted: false,
    })
      .populate('members.user', 'firstName lastName email avatar')
      .sort({ updatedAt: -1 })
      .exec();
  }
}

export default new ProjectRepository();
