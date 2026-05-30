import { Router } from 'express';
import { authenticate, authorize } from '@middleware/auth';
import { validate } from '@middleware/validate';
import { auditLog } from '@middleware/auditLog';
import {
  getReports,
  getReportById,
  createReport,
  updateReport,
  submitReport,
  approveReport,
  rejectReport,
  getMyReports,
} from './controller';
import {
  createReportSchema,
  updateReportSchema,

  rejectReportSchema,
  reportQuerySchema,
} from './validator';

const router = Router();

router.get('/my', authenticate, getMyReports);

router.get('/', authenticate, validate(reportQuerySchema, 'query'), getReports);
router.get('/:id', authenticate, getReportById);
router.post('/', authenticate, validate(createReportSchema), auditLog('CREATE_REPORT', 'report'), createReport);
router.put('/:id', authenticate, validate(updateReportSchema), updateReport);
router.post('/:id/submit', authenticate, auditLog('SUBMIT_REPORT', 'report'), submitReport);
router.post('/:id/approve', authenticate, authorize('director', 'manager'), auditLog('APPROVE_REPORT', 'report'), approveReport);
router.post('/:id/reject', authenticate, authorize('director', 'manager'), validate(rejectReportSchema), auditLog('REJECT_REPORT', 'report'), rejectReport);

export default router;
