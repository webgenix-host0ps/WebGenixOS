import { Router } from 'express';
import { authenticate, authorize } from '@middleware/auth';
import { validate } from '@middleware/validate';
import { auditLog } from '@middleware/auditLog';
import {
  getProjects,
  getProjectById,
  createProject,
  updateProject,
  archiveProject,
  deleteProject,
  addMember,
  removeMember,
  addMilestone,
  getUserProjects,
  getProjectStats,
} from './controller';
import {
  createProjectSchema,
  updateProjectSchema,
  addMemberSchema,
  milestoneSchema,
  projectQuerySchema,
} from './validator';

const router = Router();

router.get('/stats', authenticate, authorize('director', 'manager'), getProjectStats);
router.get('/my', authenticate, getUserProjects);

router.get('/', authenticate, validate(projectQuerySchema, 'query'), getProjects);
router.get('/:id', authenticate, getProjectById);
router.post('/', authenticate, authorize('director', 'manager'), validate(createProjectSchema), auditLog('CREATE_PROJECT', 'project'), createProject);
router.put('/:id', authenticate, authorize('director', 'manager'), validate(updateProjectSchema), auditLog('UPDATE_PROJECT', 'project'), updateProject);
router.patch('/:id/archive', authenticate, authorize('director', 'manager'), auditLog('ARCHIVE_PROJECT', 'project'), archiveProject);
router.delete('/:id', authenticate, authorize('director'), auditLog('DELETE_PROJECT', 'project'), deleteProject);

router.post('/:id/members', authenticate, authorize('director', 'manager'), validate(addMemberSchema), auditLog('ADD_MEMBER', 'project'), addMember);
router.delete('/:id/members/:memberId', authenticate, authorize('director', 'manager'), auditLog('REMOVE_MEMBER', 'project'), removeMember);

router.post('/:id/milestones', authenticate, authorize('director', 'manager'), validate(milestoneSchema), auditLog('ADD_MILESTONE', 'project'), addMilestone);

export default router;
