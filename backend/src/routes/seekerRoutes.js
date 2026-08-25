import { Router } from 'express';
import * as seekerController from '../controllers/seekerController.js';
import { authenticate, authorize } from '../middleware/auth.js';
import validate from '../middleware/validate.js';
import { seekerProfileRules } from '../validators/profileValidators.js';
import { uploadAvatar, uploadResume } from '../config/multer.js';

const router = Router();

router.use(authenticate, authorize('seeker'));

router.get('/profile', seekerController.getProfile);
router.put('/profile', seekerProfileRules, validate, seekerController.updateProfile);
router.post('/resume', uploadResume.single('resume'), seekerController.uploadResume);
router.post('/avatar', uploadAvatar.single('avatar'), seekerController.uploadAvatar);

export default router;
