import { Router } from 'express';
import * as employerController from '../controllers/employerController.js';
import { authenticate, authorize } from '../middleware/auth.js';
import validate from '../middleware/validate.js';
import { employerProfileRules } from '../validators/profileValidators.js';
import { uploadLogo } from '../config/multer.js';

const router = Router();

router.use(authenticate, authorize('employer'));

router.get('/profile', employerController.getProfile);
router.put('/profile', employerProfileRules, validate, employerController.updateProfile);
router.post('/logo', uploadLogo.single('logo'), employerController.uploadLogo);

export default router;
