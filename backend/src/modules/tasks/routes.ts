import { Router } from 'express';
import { authenticate, authorize } from '@middleware/auth';
import { validate } from '@middleware/validate';
import { auditLog } from '@middleware/auditLog';
import {
  getTasks,
  getTaskById,
  createTask,
  updateTask,
  deleteTask,
  addComment,
  claimTask,
  updateTaskStatus,
  getUserTasks,
  getProjectTasks,
  addWatcher,
  unassignSelf,
  logWork,
  bulkUpdate,
  bulkDelete,
  bulkTransition,
  getKanbanBoard,
  getRoadmap,
  getCalendarTasks,
  searchJQL,
  getTaskAnalytics,
} from './controller';
import {
  createTaskSchema,
  updateTaskSchema,
  addCommentSchema,
  logWorkSchema,
  taskQuerySchema,
  bulkTaskSchema,
} from './validator';

const router = Router();

router.get('/analytics', authenticate, authorize('director', 'manager'), getTaskAnalytics);
router.get('/my', authenticate, getUserTasks);
router.get('/kanban', authenticate, getKanbanBoard);
router.get('/roadmap', authenticate, authorize('director', 'manager'), getRoadmap);
router.get('/calendar', authenticate, getCalendarTasks);
router.get('/jql', authenticate, searchJQL);

router.get('/', authenticate, validate(taskQuerySchema, 'query'), getTasks);
router.get('/:id', authenticate, getTaskById);
router.post('/', authenticate, validate(createTaskSchema), auditLog('CREATE_TASK', 'task'), createTask);
router.put('/:id', authenticate, validate(updateTaskSchema), auditLog('UPDATE_TASK', 'task'), updateTask);
router.delete('/:id', authenticate, auditLog('DELETE_TASK', 'task'), deleteTask);

router.post('/bulk/update', authenticate, authorize('manager', 'director'), validate(bulkTaskSchema), bulkUpdate);
router.post('/bulk/delete', authenticate, authorize('manager', 'director'), validate(bulkTaskSchema), bulkDelete);
router.post('/bulk/transition', authenticate, authorize('manager', 'director'), validate(bulkTaskSchema), bulkTransition);

router.post('/:id/comments', authenticate, validate(addCommentSchema), addComment);
router.post('/:id/claim', authenticate, claimTask);
router.post('/:id/unassign', authenticate, unassignSelf);
router.patch('/:id/status', authenticate, updateTaskStatus);
router.post('/:id/watch', authenticate, addWatcher);
router.post('/:id/worklog', authenticate, validate(logWorkSchema), logWork);

router.get('/project/:projectId', authenticate, getProjectTasks);

export default router;
