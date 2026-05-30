import Report, { IReportDocument } from './schema';
import { CreateReportDto, UpdateReportDto } from './types';
import { FilterQuery } from 'mongoose';

class ReportRepository {
  async create(data: CreateReportDto & { userId: string }): Promise<IReportDocument> {
    const report = new Report(data);
    return report.save();
  }

  async findById(id: string): Promise<IReportDocument | null> {
    return Report.findById(id)
      .populate('userId', 'firstName lastName email avatar department')
      .populate('approvedBy', 'firstName lastName email')
      .populate('completedTaskIds', 'title status')
      .exec();
  }

  async update(id: string, data: UpdateReportDto & { updatedBy?: string }): Promise<IReportDocument | null> {
    return Report.findByIdAndUpdate(
      id,
      { $set: { ...data, updatedBy: data.updatedBy } },
      { new: true, runValidators: true }
    ).exec();
  }

  async submit(id: string, userId: string): Promise<IReportDocument | null> {
    return Report.findByIdAndUpdate(
      id,
      { $set: { status: 'submitted', submittedAt: new Date(), updatedBy: userId } },
      { new: true }
    ).exec();
  }

  async approve(id: string, approvedBy: string): Promise<IReportDocument | null> {
    return Report.findByIdAndUpdate(
      id,
      { $set: { status: 'approved', approvedBy, approvedAt: new Date() } },
      { new: true }
    ).exec();
  }

  async reject(id: string, approvedBy: string, reason: string): Promise<IReportDocument | null> {
    return Report.findByIdAndUpdate(
      id,
      { $set: { status: 'rejected', approvedBy, rejectionReason: reason } },
      { new: true }
    ).exec();
  }

  async findAll(
    filter: FilterQuery<IReportDocument> = {},
    skip: number = 0,
    limit: number = 20,
    sort: Record<string, 1 | -1> = { createdAt: -1 }
  ): Promise<{ reports: IReportDocument[]; total: number }> {
    const query = { isDeleted: false, ...filter };
    const [reports, total] = await Promise.all([
      Report.find(query)
        .populate('userId', 'firstName lastName email avatar department')
        .sort(sort)
        .skip(skip)
        .limit(limit)
        .exec(),
      Report.countDocuments(query).exec(),
    ]);
    return { reports, total };
  }

  async getUserReports(
    userId: string,
    type?: string,
    skip: number = 0,
    limit: number = 20
  ): Promise<{ reports: IReportDocument[]; total: number }> {
    const filter: FilterQuery<IReportDocument> = { userId, isDeleted: false };
    if (type) filter.type = type;

    const [reports, total] = await Promise.all([
      Report.find(filter).sort({ periodStart: -1 }).skip(skip).limit(limit).exec(),
      Report.countDocuments(filter).exec(),
    ]);
    return { reports, total };
  }

  async getLatestReport(userId: string, type: string): Promise<IReportDocument | null> {
    return Report.findOne({ userId, type, isDeleted: false })
      .sort({ periodStart: -1 })
      .exec();
  }

  async getReportAnalytics(filter: Record<string, unknown> = {}): Promise<any> {
    const match = { isDeleted: false, ...filter };

    const analytics = await Report.aggregate([
      { $match: match },
      {
        $group: {
          _id: '$type',
          count: { $sum: 1 },
          submitted: { $sum: { $cond: [{ $eq: ['$status', 'submitted'] }, 1, 0] } },
          approved: { $sum: { $cond: [{ $eq: ['$status', 'approved'] }, 1, 0] } },
          rejected: { $sum: { $cond: [{ $eq: ['$status', 'rejected'] }, 1, 0] } },
          draft: { $sum: { $cond: [{ $eq: ['$status', 'draft'] }, 1, 0] } },
        },
      },
    ]).exec();

    return analytics;
  }
}

export default new ReportRepository();
