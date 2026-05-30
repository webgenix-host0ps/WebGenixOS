export type ReportType = 'daily' | 'weekly' | 'monthly';
export type ReportStatus = 'draft' | 'submitted' | 'approved' | 'rejected';

export interface IReport {
  _id: string;
  type: ReportType;
  status: ReportStatus;
  userId: string;
  workCompleted: string;
  completedTaskIds: string[];
  blockers?: string;
  tomorrowPlan?: string;
  achievements?: string;
  challenges?: string;
  nextMonthGoals?: string;
  periodStart: Date;
  periodEnd: Date;
  submittedAt?: Date;
  approvedBy?: string;
  approvedAt?: Date;
  rejectionReason?: string;
  createdAt: Date;
  updatedAt: Date;
  isDeleted: boolean;
}

export interface CreateReportDto {
  type: ReportType;
  workCompleted: string;
  completedTaskIds?: string[];
  blockers?: string;
  tomorrowPlan?: string;
  achievements?: string;
  challenges?: string;
  nextMonthGoals?: string;
  periodStart: string;
  periodEnd: string;
}

export interface UpdateReportDto {
  workCompleted?: string;
  completedTaskIds?: string[];
  blockers?: string;
  tomorrowPlan?: string;
  achievements?: string;
  challenges?: string;
  nextMonthGoals?: string;
}
