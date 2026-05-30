export type WorkflowStep = 'backlog' | 'ready' | 'in_progress' | 'review' | 'blocked' | 'completed' | 'archived';

export interface IWorkflowTransition {
  from: string;
  to: string;
  name: string;
  requiredRole?: string[];
}

export interface IWorkflow {
  _id: string;
  name: string;
  description?: string;
  project?: string;
  isActive: boolean;
  transitions: IWorkflowTransition[];
  createdAt: Date;
  updatedAt: Date;
  isDeleted: boolean;
}

export interface CreateWorkflowDto {
  name: string;
  description?: string;
  project?: string;
  transitions: { from: string; to: string; name: string; requiredRole?: string[] }[];
}

export interface UpdateWorkflowDto {
  name?: string;
  description?: string;
  isActive?: boolean;
  transitions?: { from: string; to: string; name: string; requiredRole?: string[] }[];
}
