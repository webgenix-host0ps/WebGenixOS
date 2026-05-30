export type WebhookEvent = 'task.created' | 'task.updated' | 'task.deleted' | 'task.status_changed' | 'project.created' | 'project.updated' | 'comment.added' | 'sprint.started' | 'sprint.completed' | 'report.submitted' | 'report.approved';

export interface IWebhook {
  _id: string;
  name: string;
  url: string;
  events: WebhookEvent[];
  secret?: string;
  project?: string;
  isActive: boolean;
  lastTriggeredAt?: Date;
  createdAt: Date;
  updatedAt: Date;
  isDeleted: boolean;
}

export interface CreateWebhookDto {
  name: string;
  url: string;
  events: WebhookEvent[];
  project?: string;
}

export interface UpdateWebhookDto {
  name?: string;
  url?: string;
  events?: WebhookEvent[];
  isActive?: boolean;
}
