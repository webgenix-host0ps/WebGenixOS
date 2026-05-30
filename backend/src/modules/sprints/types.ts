export type SprintStatus = 'planning' | 'active' | 'completed' | 'cancelled';

export interface ISprint {
  _id: string;
  name: string;
  goal?: string;
  project: string;
  status: SprintStatus;
  startDate: Date;
  endDate: Date;
  createdAt: Date;
  updatedAt: Date;
  isDeleted: boolean;
}

export interface CreateSprintDto {
  name: string;
  goal?: string;
  project: string;
  startDate: string;
  endDate: string;
}

export interface UpdateSprintDto {
  name?: string;
  goal?: string;
  status?: SprintStatus;
  startDate?: string;
  endDate?: string;
}
