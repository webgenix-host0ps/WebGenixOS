import AttachmentRepository from './repository';
import { CreateAttachmentDto, IAttachment } from './types';
import { NotFoundError } from '@utils/errors';
import logger from '@utils/logger';

interface MulterFile {
  originalname: string;
  filename: string;
  mimetype: string;
  size: number;
  path: string;
}

class AttachmentService {
  private sanitize(doc: Record<string, unknown>): IAttachment {
    return {
      _id: doc._id as string,
      originalName: doc.originalName as string,
      fileName: doc.fileName as string,
      mimeType: doc.mimeType as string,
      size: doc.size as number,
      path: doc.path as string,
      resourceType: doc.resourceType as IAttachment['resourceType'],
      resourceId: doc.resourceId as string,
      uploadedBy: (doc.createdBy as string) || '',
      createdAt: doc.createdAt as Date,
      updatedAt: doc.updatedAt as Date,
      isDeleted: doc.isDeleted as boolean,
    };
  }

  async upload(file: MulterFile, dto: CreateAttachmentDto, userId: string): Promise<IAttachment> {
    const attachment = await AttachmentRepository.create({
      originalName: file.originalname,
      fileName: file.filename,
      mimeType: file.mimetype,
      size: file.size,
      path: file.path,
      resourceType: dto.resourceType,
      resourceId: dto.resourceId,
      createdBy: userId,
    });
    logger.info(`File uploaded: ${file.filename} by ${userId}`);
    return this.sanitize(attachment.toObject());
  }

  async getByResource(resourceType: string, resourceId: string): Promise<IAttachment[]> {
    const attachments = await AttachmentRepository.findByResource(resourceType, resourceId);
    return attachments.map((a) => this.sanitize(a.toObject()));
  }

  async delete(id: string): Promise<void> {
    const attachment = await AttachmentRepository.findById(id);
    if (!attachment) throw new NotFoundError('Attachment not found');
    await AttachmentRepository.delete(id);
    logger.info(`Attachment deleted: ${id}`);
  }
}

export default new AttachmentService();
