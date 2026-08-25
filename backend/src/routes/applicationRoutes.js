import { Router } from 'express';
import { body } from 'express-validator';
import * as applicationController from '../controllers/applicationController.js';
import { authenticate, authorize } from '../middleware/auth.js';
import validate from '../middleware/validate.js';
import { APPLICATION_STATUSES } from '../constants/applicationStatus.js';

const router = Router();

const statusRules = [
  body('status').isIn(APPLICATION_STATUSES).withMessage('Invalid application status'),
  body('notes').optional().isString(),
];

router.get('/mine/jobs', authenticate, authorize('seeker'), applicationController.myJobApplications);
router.get(
  '/mine/internships',
  authenticate,
  authorize('seeker'),
  applicationController.myInternshipApplications
);

router.post('/jobs/:id/apply', authenticate, authorize('seeker'), applicationController.applyToJob);
router.post(
  '/internships/:id/apply',
  authenticate,
  authorize('seeker'),
  applicationController.applyToInternship
);

router.get('/jobs/:id/applicants', authenticate, authorize('employer'), applicationController.jobApplicants);
router.get(
  '/internships/:id/applicants',
  authenticate,
  authorize('employer'),
  applicationController.internshipApplicants
);

router.patch(
  '/jobs/:id/status',
  authenticate,
  authorize('employer'),
  statusRules,
  validate,
  applicationController.updateJobApplicationStatus
);
router.patch(
  '/internships/:id/status',
  authenticate,
  authorize('employer'),
  statusRules,
  validate,
  applicationController.updateInternshipApplicationStatus
);

export default router;
