import { Router } from 'express';
import authRoutes from './authRoutes.js';
import seekerRoutes from './seekerRoutes.js';
import employerRoutes from './employerRoutes.js';
import jobRoutes from './jobRoutes.js';
import internshipRoutes from './internshipRoutes.js';
import applicationRoutes from './applicationRoutes.js';
import dashboardRoutes from './dashboardRoutes.js';
import adminRoutes from './adminRoutes.js';
import masterDataRoutes from './masterDataRoutes.js';

const router = Router();

router.get('/health', (req, res) => {
  res.json({
    success: true,
    message: 'NextNaukri API is running',
    data: { service: 'nextnaukri-backend', version: '1.0.0' },
  });
});

router.use('/auth', authRoutes);
router.use('/seeker', seekerRoutes);
router.use('/employer', employerRoutes);
router.use('/jobs', jobRoutes);
router.use('/internships', internshipRoutes);
router.use('/applications', applicationRoutes);
router.use('/dashboard', dashboardRoutes);
router.use('/admin', adminRoutes);
router.use('/master-data', masterDataRoutes);

export default router;
