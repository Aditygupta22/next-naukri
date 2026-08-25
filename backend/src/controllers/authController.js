import asyncHandler from '../utils/asyncHandler.js';
import { sendSuccess } from '../utils/response.js';
import * as authService from '../services/authService.js';

export const register = asyncHandler(async (req, res) => {
  const data = await authService.registerUser(req.body);
  sendSuccess(res, {
    statusCode: 201,
    message: 'Registration successful. Please verify your email with the OTP.',
    data,
  });
});

export const login = asyncHandler(async (req, res) => {
  const data = await authService.loginUser(req.body);
  const message = data.user.isEmailVerified
    ? 'Login successful'
    : 'Login successful. Please verify your email with the OTP.';
  sendSuccess(res, { message, data });
});

export const verifyOtp = asyncHandler(async (req, res) => {
  const data = await authService.verifyOtp(req.body);
  sendSuccess(res, { message: 'Email verified successfully', data });
});

export const resendOtp = asyncHandler(async (req, res) => {
  const data = await authService.resendOtp(req.body);
  sendSuccess(res, { message: 'OTP resent successfully', data });
});

export const forgotPassword = asyncHandler(async (req, res) => {
  const data = await authService.forgotPassword(req.body);
  sendSuccess(res, { message: data.message, data });
});

export const resetPassword = asyncHandler(async (req, res) => {
  const data = await authService.resetPassword(req.body);
  sendSuccess(res, { message: data.message, data });
});

export const changePassword = asyncHandler(async (req, res) => {
  const data = await authService.changePassword(req.user.id, req.body);
  sendSuccess(res, { message: data.message, data });
});

export const getMe = asyncHandler(async (req, res) => {
  const data = await authService.getSession(req.user.id);
  sendSuccess(res, { message: 'Session fetched', data });
});

export const logout = asyncHandler(async (req, res) => {
  sendSuccess(res, { message: 'Logged out successfully' });
});
