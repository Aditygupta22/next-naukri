import { Router } from 'express';
import * as jobController from '../controllers/jobController.js';
import { authenticate, authorize } from '../middleware/auth.js';
import validate from '../middleware/validate.js';
import { jobRules, statusRules } from '../validators/opportunityValidators.js';

const router = Router();

router.get('/', jobController.listPublicJobs);
router.get('/mine', authenticate, authorize('employer'), jobController.listMyJobs);
router.get('/manage/:id', authenticate, authorize('employer'), jobController.getEmployerJob);
router.post('/', authenticate, authorize('employer'), jobRules, validate, jobController.createJob);
router.put('/:id', authenticate, authorize('employer'), jobRules, validate, jobController.updateJob);
router.patch('/:id/status', authenticate, authorize('employer'), statusRules, validate, jobController.updateJobStatus);
router.delete('/:id', authenticate, authorize('employer'), jobController.deleteJob);
router.get('/:id', jobController.getPublicJob);

export default router;
