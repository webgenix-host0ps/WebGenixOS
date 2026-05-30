import ProjectRepository from './repository';
import {
  CreateProjectDto,
  UpdateProjectDto,
  AddMemberDto,
  MilestoneDto,
  ProjectStatus,
  IProject,
} from './types';
import { NotFoundError, BadRequestError } from '@utils/errors';
import logger from '@utils/logger';

class ProjectService {
  private sanitizeProject(project: Record<string, unknown>): IProject {
    return {
      _id: project._id as string,
      name: project.name as string,
      description: project.description as string | undefined,
      status: project.status as ProjectStatus,
      startDate: project.startDate as Date | undefined,
      endDate: project.endDate as Date | undefined,
      members: project.members as IProject['members'],
      milestones: project.milestones as IProject['milestones'],
      activityLogs: project.activityLogs as IProject['activityLogs'],
      createdBy: (project.createdBy as string) || '',
      updatedBy: project.updatedBy as string | undefined,
      createdAt: project.createdAt as Date,
      updatedAt: project.updatedAt as Date,
      isDeleted: project.isDeleted as boolean,
    };
  }

  async createProject(data: CreateProjectDto, userId: string): Promise<IProject> {
    const project = await ProjectRepository.create({ ...data, createdBy: userId });
    logger.info(`Project created: ${project.name}`);
    return this.sanitizeProject(project.toObject());
  }

  async getProjectById(id: string): Promise<IProject> {
    const project = await ProjectRepository.findById(id);
    if (!project) {
      throw new NotFoundError('Project not found');
    }
    return this.sanitizeProject(project.toObject());
  }

  async updateProject(id: string, data: UpdateProjectDto, userId: string): Promise<IProject> {
    const project = await ProjectRepository.findById(id);
    if (!project) {
      throw new NotFoundError('Project not found');
    }

    const updatedProject = await ProjectRepository.update(id, { ...data, updatedBy: userId });
    if (!updatedProject) {
      throw new NotFoundError('Project not found after update');
    }

    await ProjectRepository.addActivityLog(id, {
      action: 'UPDATE_PROJECT',
      userId,
      description: `Project details updated`,
    });

    logger.info(`Project updated: ${updatedProject.name}`);
    return this.sanitizeProject(updatedProject.toObject());
  }

  async archiveProject(id: string, userId: string): Promise<IProject> {
    const project = await ProjectRepository.update(id, { status: 'archived' as ProjectStatus, updatedBy: userId });
    if (!project) {
      throw new NotFoundError('Project not found');
    }

    await ProjectRepository.addActivityLog(id, {
      action: 'ARCHIVE_PROJECT',
      userId,
      description: 'Project archived',
    });

    logger.info(`Project archived: ${project.name}`);
    return this.sanitizeProject(project.toObject());
  }

  async deleteProject(id: string, userId: string): Promise<void> {
    const project = await ProjectRepository.findById(id);
    if (!project) {
      throw new NotFoundError('Project not found');
    }

    await ProjectRepository.softDelete(id, userId);
    logger.info(`Project soft deleted: ${project.name}`);
  }

  async listProjects(
    filter: Record<string, unknown> = {},
    skip: number = 0,
    limit: number = 20,
    sort: Record<string, 1 | -1> = { createdAt: -1 },
    userId?: string,
    userRole?: string
  ): Promise<{ projects: IProject[]; total: number }> {
    const query: Record<string, unknown> = { ...filter };

    if (userId && userRole === 'employee') {
      query['members.user'] = userId;
    }

    const { projects, total } = await ProjectRepository.findAll(query as any, skip, limit, sort);
    return {
      projects: projects.map((p) => this.sanitizeProject(p.toObject())),
      total,
    };
  }

  async addMember(projectId: string, memberData: AddMemberDto, userId: string): Promise<IProject> {
    const project = await ProjectRepository.findById(projectId);
    if (!project) {
      throw new NotFoundError('Project not found');
    }

    const alreadyMember = project.members.some(
      (m) => m.user.toString() === memberData.userId
    );
    if (alreadyMember) {
      throw new BadRequestError('User is already a member of this project');
    }

    const updatedProject = await ProjectRepository.addMember(projectId, memberData);
    if (!updatedProject) {
      throw new NotFoundError('Project not found');
    }

    await ProjectRepository.addActivityLog(projectId, {
      action: 'ADD_MEMBER',
      userId,
      description: `Added member to project`,
      metadata: { memberId: memberData.userId },
    });

    return this.sanitizeProject(updatedProject.toObject());
  }

  async removeMember(projectId: string, memberUserId: string, userId: string): Promise<IProject> {
    const project = await ProjectRepository.findById(projectId);
    if (!project) {
      throw new NotFoundError('Project not found');
    }

    if (project.members.length <= 1) {
      throw new BadRequestError('Cannot remove the last member of the project');
    }

    const updatedProject = await ProjectRepository.removeMember(projectId, memberUserId);
    if (!updatedProject) {
      throw new NotFoundError('Project not found');
    }

    await ProjectRepository.addActivityLog(projectId, {
      action: 'REMOVE_MEMBER',
      userId,
      description: `Removed member from project`,
      metadata: { memberId: memberUserId },
    });

    return this.sanitizeProject(updatedProject.toObject());
  }

  async addMilestone(projectId: string, milestone: MilestoneDto, userId: string): Promise<IProject> {
    const project = await ProjectRepository.findById(projectId);
    if (!project) {
      throw new NotFoundError('Project not found');
    }

    const updatedProject = await ProjectRepository.addMilestone(projectId, milestone);
    if (!updatedProject) {
      throw new NotFoundError('Project not found');
    }

    await ProjectRepository.addActivityLog(projectId, {
      action: 'ADD_MILESTONE',
      userId,
      description: `Milestone added: ${milestone.title}`,
    });

    return this.sanitizeProject(updatedProject.toObject());
  }

  async getUserProjects(userId: string): Promise<IProject[]> {
    const projects = await ProjectRepository.getUserProjects(userId);
    return projects.map((p) => this.sanitizeProject(p.toObject()));
  }

  async getProjectStats(): Promise<Record<ProjectStatus, number>> {
    return ProjectRepository.getProjectStats();
  }
}

export default new ProjectService();
