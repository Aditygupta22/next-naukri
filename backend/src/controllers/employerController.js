import asyncHandler from '../utils/asyncHandler.js';
import { sendSuccess } from '../utils/response.js';
import * as employerService from '../services/employerService.js';

export const getProfile = asyncHandler(async (req, res) => {
  const data = await employerService.getEmployerProfile(req.user.id);
  sendSuccess(res, { message: 'Employer profile fetched', data });
});

export const updateProfile = asyncHandler(async (req, res) => {
  const data = await employerService.updateEmployerProfile(req.user.id, req.body);
  sendSuccess(res, { message: 'Employer profile updated', data });
});

export const uploadLogo = asyncHandler(async (req, res) => {
  const data = await employerService.uploadCompanyLogo(req.user.id, req.file);
  sendSuccess(res, { message: 'Company logo uploaded', data });
});
