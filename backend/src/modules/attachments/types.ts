export type AttachmentResourceType = 'task' | 'comment' | 'project' | 'user' | 'report';
export interface IAttachment {
  _id: string;
  originalName: string;
  fileName: string;
  mimeType: string;
  size: number;
  path: string;
  resourceType: AttachmentResourceType;
  resourceId: string;
  uploadedBy: string;
  createdAt: Date;
  updatedAt: Date;
  isDeleted: boolean;
}
export interface CreateAttachmentDto {
  originalName: string;
  fileName: string;
  mimeType: string;
  size: number;
  path: string;
  resourceType: AttachmentResourceType;
  resourceId: string;
}
