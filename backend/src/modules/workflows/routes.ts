import { Router } from 'express';
import { authenticate, authorize } from '@middleware/auth';
import { validate } from '@middleware/validate';
import {
  getWorkflows,
  getWorkflowById,
  createWorkflow,
  updateWorkflow,
  deleteWorkflow,
  getActiveWorkflow,
} from './controller';
import {
  createWorkflowSchema,
  updateWorkflowSchema,
} from './validator';

const router = Router();

router.get('/', authenticate, getWorkflows);
router.get('/:id', authenticate, getWorkflowById);
router.post('/', authenticate, authorize('director', 'manager'), validate(createWorkflowSchema), createWorkflow);
router.put('/:id', authenticate, authorize('director', 'manager'), validate(updateWorkflowSchema), updateWorkflow);
router.delete('/:id', authenticate, authorize('director'), deleteWorkflow);
router.get('/project/:projectId', authenticate, getActiveWorkflow);

export default router;
