import { Router } from 'express';
import { authenticate, authorize } from '@middleware/auth';
import { validate } from '@middleware/validate';
import {
  getSprints,
  getSprintById,
  createSprint,
  updateSprint,
  deleteSprint,
  getProjectSprints,
  getActiveSprint,
  completeSprint,
} from './controller';
import {
  createSprintSchema,
  updateSprintSchema,
  sprintQuerySchema,
} from './validator';

const router = Router();

router.get('/', authenticate, validate(sprintQuerySchema, 'query'), getSprints);
router.get('/active', authenticate, getActiveSprint);
router.get('/project/:projectId', authenticate, getProjectSprints);
router.get('/:id', authenticate, getSprintById);
router.post('/', authenticate, authorize('manager', 'director'), validate(createSprintSchema), createSprint);
router.put('/:id', authenticate, authorize('manager', 'director'), validate(updateSprintSchema), updateSprint);
router.delete('/:id', authenticate, authorize('director'), deleteSprint);
router.post('/:id/complete', authenticate, authorize('manager', 'director'), completeSprint);

export default router;
