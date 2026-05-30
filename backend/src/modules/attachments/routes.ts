import { Router } from 'express';
import multer from 'multer';
import path from 'path';
import { authenticate } from '@middleware/auth';
import { auditLog } from '@middleware/auditLog';
import { uploadFile, getAttachments, deleteAttachment } from './controller';

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, path.resolve(__dirname, '../../../uploads')),
  filename: (_req, file, cb) => cb(null, `${Date.now()}-${file.originalname}`),
});

export const upload = multer({
  storage,
  limits: { fileSize: 50 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    const allowed = ['image/jpeg','image/png','image/gif','image/webp','application/pdf','text/plain','text/csv','application/json','application/zip','application/msword','application/vnd.openxmlformats-officedocument.wordprocessingml.document','application/vnd.ms-excel','application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'];
    if (allowed.includes(file.mimetype)) cb(null, true);
    else cb(new Error('File type not allowed'));
  },
});

const router = Router();

router.post('/upload', authenticate, upload.single('file'), auditLog('UPLOAD_FILE', 'attachment'), uploadFile);
router.get('/', authenticate, getAttachments);
router.delete('/:id', authenticate, auditLog('DELETE_ATTACHMENT', 'attachment'), deleteAttachment);

export default router;
