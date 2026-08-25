import asyncHandler from '../utils/asyncHandler.js';
import { sendSuccess } from '../utils/response.js';
import * as seekerService from '../services/seekerService.js';

export const getProfile = asyncHandler(async (req, res) => {
  const data = await seekerService.getSeekerProfile(req.user.id);
  sendSuccess(res, { message: 'Seeker profile fetched', data });
});

export const updateProfile = asyncHandler(async (req, res) => {
  const data = await seekerService.updateSeekerProfile(req.user.id, req.body);
  sendSuccess(res, { message: 'Seeker profile updated', data });
});

export const uploadResume = asyncHandler(async (req, res) => {
  const data = await seekerService.uploadSeekerResume(req.user.id, req.file);
  sendSuccess(res, { message: 'Resume uploaded', data });
});

export const uploadAvatar = asyncHandler(async (req, res) => {
  const data = await seekerService.uploadSeekerAvatar(req.user.id, req.file);
  sendSuccess(res, { message: 'Profile picture uploaded', data });
});
