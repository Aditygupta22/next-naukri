import { Router } from 'express';
import * as dashboardController from '../controllers/dashboardController.js';
import { authenticate, authorize } from '../middleware/auth.js';

const router = Router();

router.get('/seeker', authenticate, authorize('seeker'), dashboardController.seekerDashboard);
router.get('/employer', authenticate, authorize('employer'), dashboardController.employerDashboard);
router.get('/admin', authenticate, authorize('admin'), dashboardController.adminDashboard);

export default router;
