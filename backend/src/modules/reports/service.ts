import ReportRepository from './repository';
import { CreateReportDto, UpdateReportDto, IReport } from './types';
import { NotFoundError, ForbiddenError } from '@utils/errors';
import logger from '@utils/logger';

class ReportService {
  private sanitizeReport(report: Record<string, unknown>): IReport {
    return {
      _id: report._id as string,
      type: report.type as IReport['type'],
      status: report.status as IReport['status'],
      userId: (report.userId as string) || '',
      workCompleted: report.workCompleted as string,
      completedTaskIds: report.completedTaskIds as string[],
      blockers: report.blockers as string | undefined,
      tomorrowPlan: report.tomorrowPlan as string | undefined,
      achievements: report.achievements as string | undefined,
      challenges: report.challenges as string | undefined,
      nextMonthGoals: report.nextMonthGoals as string | undefined,
      periodStart: report.periodStart as Date,
      periodEnd: report.periodEnd as Date,
      submittedAt: report.submittedAt as Date | undefined,
      approvedBy: report.approvedBy as string | undefined,
      approvedAt: report.approvedAt as Date | undefined,
      rejectionReason: report.rejectionReason as string | undefined,
      createdAt: report.createdAt as Date,
      updatedAt: report.updatedAt as Date,
      isDeleted: report.isDeleted as boolean,
    };
  }

  async createReport(data: CreateReportDto, userId: string): Promise<IReport> {
    const report = await ReportRepository.create({ ...data, userId });
    logger.info(`Report created: ${report.type} by ${userId}`);
    return this.sanitizeReport(report.toObject());
  }

  async getReportById(id: string): Promise<IReport> {
    const report = await ReportRepository.findById(id);
    if (!report) throw new NotFoundError('Report not found');
    return this.sanitizeReport(report.toObject());
  }

  async updateReport(id: string, data: UpdateReportDto, userId: string): Promise<IReport> {
    const report = await ReportRepository.findById(id);
    if (!report) throw new NotFoundError('Report not found');

    if (report.userId.toString() !== userId) {
      throw new ForbiddenError('You can only update your own reports');
    }

    if (report.status === 'approved') {
      throw new ForbiddenError('Cannot update an approved report');
    }

    const updated = await ReportRepository.update(id, { ...data, updatedBy: userId });
    if (!updated) throw new NotFoundError('Report not found after update');

    return this.sanitizeReport(updated.toObject());
  }

  async submitReport(id: string, userId: string): Promise<IReport> {
    const report = await ReportRepository.findById(id);
    if (!report) throw new NotFoundError('Report not found');

    if (report.userId.toString() !== userId) {
      throw new ForbiddenError('You can only submit your own reports');
    }

    const updated = await ReportRepository.submit(id, userId);
    if (!updated) throw new NotFoundError('Report not found');

    logger.info(`Report submitted: ${id}`);
    return this.sanitizeReport(updated.toObject());
  }

  async approveReport(id: string, approvedBy: string): Promise<IReport> {
    const report = await ReportRepository.findById(id);
    if (!report) throw new NotFoundError('Report not found');

    if (report.status !== 'submitted') {
      throw new ForbiddenError('Only submitted reports can be approved');
    }

    const updated = await ReportRepository.approve(id, approvedBy);
    if (!updated) throw new NotFoundError('Report not found');

    logger.info(`Report approved: ${id}`);
    return this.sanitizeReport(updated.toObject());
  }

  async rejectReport(id: string, approvedBy: string, reason: string): Promise<IReport> {
    const report = await ReportRepository.findById(id);
    if (!report) throw new NotFoundError('Report not found');

    if (report.status !== 'submitted') {
      throw new ForbiddenError('Only submitted reports can be rejected');
    }

    const updated = await ReportRepository.reject(id, approvedBy, reason);
    if (!updated) throw new NotFoundError('Report not found');

    return this.sanitizeReport(updated.toObject());
  }

  async listReports(
    filter: Record<string, unknown> = {},
    skip: number = 0,
    limit: number = 20,
    sort: Record<string, 1 | -1> = { createdAt: -1 },
    userId?: string,
    userRole?: string
  ): Promise<{ reports: IReport[]; total: number }> {
    const query: Record<string, unknown> = { ...filter };
    if (userId && userRole === 'employee') {
      query.userId = userId;
    }

    const { reports, total } = await ReportRepository.findAll(query as any, skip, limit, sort);
    return {
      reports: reports.map((r) => this.sanitizeReport(r.toObject())),
      total,
    };
  }

  async getUserReports(
    userId: string,
    type?: string,
    page: number = 1,
    limit: number = 20
  ): Promise<{ reports: IReport[]; total: number }> {
    const skip = (page - 1) * limit;
    const { reports, total } = await ReportRepository.getUserReports(userId, type, skip, limit);
    return {
      reports: reports.map((r) => this.sanitizeReport(r.toObject())),
      total,
    };
  }
}

export default new ReportService();
