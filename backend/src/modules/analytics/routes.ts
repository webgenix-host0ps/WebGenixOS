import { Router } from 'express';
import { authenticate, authorize } from '@middleware/auth';
import {
  getDashboardMetrics,
  getTeamPerformance,
  getWorkloadDistribution,
} from './controller';

const router = Router();

router.get('/dashboard', authenticate, authorize('director', 'manager'), getDashboardMetrics);
router.get('/team-performance', authenticate, authorize('director', 'manager'), getTeamPerformance);
router.get('/workload', authenticate, authorize('director', 'manager'), getWorkloadDistribution);

export default router;
