import { Router } from 'express';
import { body } from 'express-validator';
import * as adminController from '../controllers/adminController.js';
import { authenticate, authorize } from '../middleware/auth.js';
import validate from '../middleware/validate.js';

const router = Router();

router.use(authenticate, authorize('admin'));

router.get('/dashboard', adminController.dashboard);
router.get('/users', adminController.listUsers);
router.get('/users/:id/applications', adminController.getSeekerApplications);
router.get('/employers', adminController.listEmployers);
router.patch(
  '/users/:id/status',
  body('status').isIn(['active', 'pending', 'blocked']),
  validate,
  adminController.updateUserStatus
);
router.patch(
  '/employers/:id/approval',
  body('approvalStatus').isIn(['pending', 'approved', 'rejected']),
  validate,
  adminController.updateEmployerApproval
);
router.get('/jobs', adminController.listJobs);
router.get('/internships', adminController.listInternships);
router.patch(
  '/jobs/:id/status',
  body('status').isIn(['draft', 'published', 'closed']),
  validate,
  adminController.updateJobStatus
);
router.patch(
  '/internships/:id/status',
  body('status').isIn(['draft', 'published', 'closed']),
  validate,
  adminController.updateInternshipStatus
);
router.delete('/jobs/:id', adminController.deleteJob);
router.delete('/internships/:id', adminController.deleteInternship);

export default router;
