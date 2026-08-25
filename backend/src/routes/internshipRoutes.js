import { Router } from 'express';
import * as internshipController from '../controllers/internshipController.js';
import { authenticate, authorize } from '../middleware/auth.js';
import validate from '../middleware/validate.js';
import { internshipRules, statusRules } from '../validators/opportunityValidators.js';

const router = Router();

router.get('/', internshipController.listPublicInternships);
router.get('/mine', authenticate, authorize('employer'), internshipController.listMyInternships);
router.get('/manage/:id', authenticate, authorize('employer'), internshipController.getEmployerInternship);
router.post('/', authenticate, authorize('employer'), internshipRules, validate, internshipController.createInternship);
router.put('/:id', authenticate, authorize('employer'), internshipRules, validate, internshipController.updateInternship);
router.patch(
  '/:id/status',
  authenticate,
  authorize('employer'),
  statusRules,
  validate,
  internshipController.updateInternshipStatus
);
router.delete('/:id', authenticate, authorize('employer'), internshipController.deleteInternship);
router.get('/:id', internshipController.getPublicInternship);

export default router;
