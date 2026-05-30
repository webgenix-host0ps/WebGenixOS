import Task, { ITaskDocument } from './schema';
import { CreateTaskDto, UpdateTaskDto, AddCommentDto, IChecklistItem } from './types';
import { FilterQuery } from 'mongoose';

class TaskRepository {
  async create(data: CreateTaskDto & { createdBy: string }): Promise<ITaskDocument> {
    const task = new Task(data);
    return task.save();
  }

  async findById(id: string): Promise<ITaskDocument | null> {
    return Task.findById(id)
      .populate('assignees', 'firstName lastName email avatar')
      .populate('createdBy', 'firstName lastName email avatar')
      .populate('project', 'name')
      .populate('sprint', 'name')
      .populate('comments.userId', 'firstName lastName avatar')
      .populate('watchers', 'firstName lastName email')
      .populate('parentTask', 'title')
      .populate('epicLink', 'title')
      .populate('worklogs.userId', 'firstName lastName')
      .exec();
  }

  async update(id: string, data: UpdateTaskDto & { updatedBy?: string }): Promise<ITaskDocument | null> {
    return Task.findByIdAndUpdate(
      id,
      { $set: { ...data, updatedBy: data.updatedBy } },
      { new: true, runValidators: true }
    )
      .populate('assignees', 'firstName lastName email avatar')
      .populate('project', 'name')
      .populate('sprint', 'name')
      .exec();
  }

  async softDelete(id: string, deletedBy: string): Promise<ITaskDocument | null> {
    return Task.findByIdAndUpdate(
      id,
      { $set: { isDeleted: true, deletedAt: new Date(), deletedBy } },
      { new: true }
    ).exec();
  }

  async findAll(
    filter: FilterQuery<ITaskDocument> = {},
    skip: number = 0,
    limit: number = 20,
    sort: Record<string, 1 | -1> = { createdAt: -1 }
  ): Promise<{ tasks: ITaskDocument[]; total: number }> {
    const query = { isDeleted: false, ...filter };
    const [tasks, total] = await Promise.all([
      Task.find(query)
        .populate('assignees', 'firstName lastName email avatar')
        .populate('createdBy', 'firstName lastName email avatar')
        .populate('project', 'name')
        .populate('sprint', 'name')
        .sort(sort)
        .skip(skip)
        .limit(limit)
        .exec(),
      Task.countDocuments(query).exec(),
    ]);
    return { tasks, total };
  }

  async addComment(taskId: string, comment: AddCommentDto & { userId: string }): Promise<ITaskDocument | null> {
    return Task.findByIdAndUpdate(
      taskId,
      {
        $push: {
          comments: {
            content: comment.content,
            userId: comment.userId,
            mentions: comment.mentions || [],
            attachments: comment.attachments || [],
            createdAt: new Date(),
          },
        },
      },
      { new: true }
    )
      .populate('comments.userId', 'firstName lastName avatar')
      .exec();
  }

  async addChecklistItem(taskId: string, item: { title: string }): Promise<ITaskDocument | null> {
    return Task.findByIdAndUpdate(
      taskId,
      { $push: { checklists: { title: item.title, isCompleted: false } } },
      { new: true }
    ).exec();
  }

  async updateChecklistItem(
    taskId: string,
    itemId: string,
    data: Partial<IChecklistItem>
  ): Promise<ITaskDocument | null> {
    const updateData: Record<string, unknown> = {};
    for (const [key, value] of Object.entries(data)) {
      updateData[`checklists.$.${key}`] = value;
    }
    return Task.findOneAndUpdate(
      { _id: taskId, 'checklists._id': itemId },
      { $set: updateData },
      { new: true }
    ).exec();
  }

  async addWatcher(taskId: string, userId: string): Promise<ITaskDocument | null> {
    return Task.findByIdAndUpdate(
      taskId,
      { $addToSet: { watchers: userId } },
      { new: true }
    ).exec();
  }

  async removeWatcher(taskId: string, userId: string): Promise<ITaskDocument | null> {
    return Task.findByIdAndUpdate(
      taskId,
      { $pull: { watchers: userId } },
      { new: true }
    ).exec();
  }

  async removeAssignee(taskId: string, userId: string): Promise<ITaskDocument | null> {
    return Task.findByIdAndUpdate(
      taskId,
      { $pull: { assignees: userId } },
      { new: true }
    )
      .populate('assignees', 'firstName lastName email avatar')
      .exec();
  }

  async claimTask(taskId: string, userId: string): Promise<ITaskDocument | null> {
    return Task.findByIdAndUpdate(
      taskId,
      {
        $addToSet: { assignees: userId },
        $set: { status: 'in_progress' },
      },
      { new: true }
    )
      .populate('assignees', 'firstName lastName email avatar')
      .exec();
  }

  async getTasksByProject(projectId: string): Promise<ITaskDocument[]> {
    return Task.find({ project: projectId, isDeleted: false })
      .populate('assignees', 'firstName lastName email avatar')
      .sort({ createdAt: -1 })
      .exec();
  }

  async getUserTasks(userId: string, status?: string): Promise<ITaskDocument[]> {
    const filter: FilterQuery<ITaskDocument> = {
      isDeleted: false,
      $or: [{ assignees: userId }, { createdBy: userId }, { watchers: userId }],
    };
    if (status) filter.status = status;

    return Task.find(filter)
      .populate('assignees', 'firstName lastName email avatar')
      .populate('project', 'name')
      .sort({ updatedAt: -1 })
      .exec();
  }

  async logWork(
    taskId: string,
    entry: { userId: string; description: string; hours: number; date: Date }
  ): Promise<ITaskDocument | null> {
    return Task.findByIdAndUpdate(
      taskId,
      {
        $push: { worklogs: entry },
        $inc: { actualHours: entry.hours },
      },
      { new: true }
    ).exec();
  }

  async bulkUpdate(taskIds: string[], data: Record<string, unknown>): Promise<number> {
    const result = await Task.updateMany(
      { _id: { $in: taskIds }, isDeleted: false },
      { $set: data }
    ).exec();
    return result.modifiedCount;
  }

  async bulkDelete(taskIds: string[], deletedBy: string): Promise<number> {
    const result = await Task.updateMany(
      { _id: { $in: taskIds }, isDeleted: false },
      { $set: { isDeleted: true, deletedAt: new Date(), deletedBy } }
    ).exec();
    return result.modifiedCount;
  }

  async getKanbanBoard(projectId?: string, sprintId?: string): Promise<Record<string, ITaskDocument[]>> {
    const match: FilterQuery<ITaskDocument> = { isDeleted: false };
    if (projectId) match.project = projectId;
    if (sprintId) match.sprint = sprintId;

    const tasks = await Task.find(match)
      .populate('assignees', 'firstName lastName email avatar')
      .sort({ priority: -1, updatedAt: -1 })
      .exec();

    const board: Record<string, ITaskDocument[]> = {};
    for (const task of tasks) {
      const status = task.status || 'backlog';
      if (!board[status]) board[status] = [];
      board[status].push(task);
    }
    return board;
  }

  async getRoadmap(projectId?: string): Promise<any[]> {
    const match: FilterQuery<ITaskDocument> = {
      isDeleted: false,
      issueType: { $in: ['epic', 'story'] },
    };
    if (projectId) match.project = projectId;

    return Task.find(match)
      .select('title description issueType status priority dueDate project assignees storyPoints')
      .populate('assignees', 'firstName lastName')
      .populate('project', 'name')
      .sort({ dueDate: 1 })
      .exec();
  }

  async getCalendarTasks(
    startDate: Date,
    endDate: Date,
    userId?: string,
  ): Promise<ITaskDocument[]> {
    const match: FilterQuery<ITaskDocument> = {
      isDeleted: false,
      dueDate: { $gte: startDate, $lte: endDate },
    };
    if (userId) match.assignees = userId;

    return Task.find(match)
      .select('title status priority dueDate assignees project issueType')
      .populate('assignees', 'firstName lastName')
      .populate('project', 'name')
      .sort({ dueDate: 1 })
      .exec();
  }

  async searchJQL(jql: string, userId?: string, userRole?: string): Promise<ITaskDocument[]> {
    const query: FilterQuery<ITaskDocument> = { isDeleted: false };
    const tokens = jql.match(/(\w+)\s*(!=|>=|<=|=|~|!~)\s*("[^"]+"|\S+)/g);

    if (tokens) {
      for (const token of tokens) {
        const parts = token.match(/(\w+)\s*(!=|>=|<=|=|~|!~)\s*("[^"]+"|\S+)/);
        if (!parts) continue;
        const [, field, op, rawVal] = parts;
        const val = rawVal.replace(/^"|"$/g, '');

        switch (field) {
          case 'status':
            if (op === '=') query.status = val;
            else if (op === '!=') query.status = { $ne: val };
            break;
          case 'priority':
            if (op === '=') query.priority = val;
            else if (op === '>=') query.priority = { $gte: val };
            else if (op === '<=') query.priority = { $lte: val };
            break;
          case 'issueType':
            if (op === '=') query.issueType = val;
            break;
          case 'assignee':
            if (op === '=') query.assignees = val;
            break;
          case 'project':
            if (op === '=') query.project = val;
            break;
          case 'sprint':
            if (op === '=') query.sprint = val;
            break;
          case 'labels':
            if (op === '=') query.labels = val;
            else if (op === '~') query.labels = { $regex: val, $options: 'i' };
            break;
          case 'text':
            if (op === '~') query.$text = { $search: val };
            break;
          case 'due':
            if (op === '=') query.dueDate = { $eq: new Date(val) };
            else if (op === '>=') query.dueDate = { $gte: new Date(val) };
            else if (op === '<=') query.dueDate = { $lte: new Date(val) };
            break;
        }
      }
    }

    if (userId && userRole === 'employee') {
      query.$or = [{ assignees: userId }, { createdBy: userId }, { watchers: userId }];
    }

    return Task.find(query)
      .populate('assignees', 'firstName lastName email avatar')
      .populate('project', 'name')
      .populate('sprint', 'name')
      .sort({ updatedAt: -1 })
      .limit(100)
      .exec();
  }

  async getTaskAnalytics(userId?: string): Promise<Record<string, unknown>> {
    const match: Record<string, unknown> = { isDeleted: false };
    if (userId) match.assignees = userId;

    const analytics = await Task.aggregate([
      { $match: match },
      {
        $group: {
          _id: null,
          totalTasks: { $sum: 1 },
          completedTasks: { $sum: { $cond: [{ $eq: ['$status', 'completed'] }, 1, 0] } },
          backlogTasks: { $sum: { $cond: [{ $eq: ['$status', 'backlog'] }, 1, 0] } },
          inProgressTasks: { $sum: { $cond: [{ $eq: ['$status', 'in_progress'] }, 1, 0] } },
          reviewTasks: { $sum: { $cond: [{ $eq: ['$status', 'review'] }, 1, 0] } },
          blockedTasks: { $sum: { $cond: [{ $eq: ['$status', 'blocked'] }, 1, 0] } },
          totalStoryPoints: { $sum: '$storyPoints' },
          completedStoryPoints: {
            $sum: { $cond: [{ $eq: ['$status', 'completed'] }, '$storyPoints', 0] },
          },
          criticalTasks: { $sum: { $cond: [{ $eq: ['$priority', 'critical'] }, 1, 0] } },
          highPriorityTasks: { $sum: { $cond: [{ $eq: ['$priority', 'high'] }, 1, 0] } },
          overdueTasks: {
            $sum: {
              $cond: [
                { $and: [{ $ne: ['$status', 'completed'] }, { $lt: ['$dueDate', new Date()] }] },
                1,
                0,
              ],
            },
          },
          totalEstimatedHours: { $sum: '$estimatedHours' },
          totalActualHours: { $sum: '$actualHours' },
          totalOriginalEstimate: { $sum: '$originalEstimate' },
        },
      },
    ]).exec();

    return analytics[0] || {
      totalTasks: 0, completedTasks: 0, backlogTasks: 0,
      inProgressTasks: 0, reviewTasks: 0, blockedTasks: 0,
      totalStoryPoints: 0, completedStoryPoints: 0,
      criticalTasks: 0, highPriorityTasks: 0, overdueTasks: 0,
      totalEstimatedHours: 0, totalActualHours: 0, totalOriginalEstimate: 0,
    };
  }

  async updateStatus(id: string, status: string, userId: string): Promise<ITaskDocument | null> {
    const update: Record<string, unknown> = { status, updatedBy: userId };
    if (status === 'completed') {
      update.completedAt = new Date();
    }
    return Task.findByIdAndUpdate(id, { $set: update }, { new: true }).exec();
  }
}

export default new TaskRepository();
