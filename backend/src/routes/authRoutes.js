import { Router } from 'express';
import * as authController from '../controllers/authController.js';
import validate from '../middleware/validate.js';
import { authenticate } from '../middleware/auth.js';
import {
  registerRules,
  loginRules,
  verifyOtpRules,
  resendOtpRules,
  forgotPasswordRules,
  resetPasswordRules,
  changePasswordRules,
} from '../validators/authValidators.js';

const router = Router();

router.post('/register', registerRules, validate, authController.register);
router.post('/login', loginRules, validate, authController.login);
router.post('/verify-otp', verifyOtpRules, validate, authController.verifyOtp);
router.post('/resend-otp', resendOtpRules, validate, authController.resendOtp);
router.post('/forgot-password', forgotPasswordRules, validate, authController.forgotPassword);
router.post('/reset-password', resetPasswordRules, validate, authController.resetPassword);

router.get('/me', authenticate, authController.getMe);
router.post('/logout', authenticate, authController.logout);
router.patch('/change-password', authenticate, changePasswordRules, validate, authController.changePassword);

export default router;
