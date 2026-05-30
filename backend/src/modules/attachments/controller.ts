import { Response } from 'express';
import AttachmentService from './service';
import { asyncHandler } from '@utils/asyncHandler';
import { sendSuccess, sendCreated } from '@utils/response';
import { AuthRequest } from '@middleware/auth';

export const uploadFile = asyncHandler(async (req: AuthRequest, res: Response) => {
  const file = req.file as Express.Multer.File;
  const attachment = await AttachmentService.upload(file, req.body, req.user!.id);
  sendCreated(res, attachment, 'File uploaded successfully');
});

export const getAttachments = asyncHandler(async (req: AuthRequest, res: Response) => {
  const { resourceType, resourceId } = req.query as { resourceType: string; resourceId: string };
  const attachments = await AttachmentService.getByResource(resourceType, resourceId);
  sendSuccess(res, attachments);
});

export const deleteAttachment = asyncHandler(async (req: AuthRequest, res: Response) => {
  await AttachmentService.delete(req.params.id);
  sendSuccess(res, null, 'Attachment deleted successfully');
});
