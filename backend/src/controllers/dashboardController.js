import asyncHandler from '../utils/asyncHandler.js';
import { sendSuccess } from '../utils/response.js';
import * as dashboardService from '../services/dashboardService.js';

export const seekerDashboard = asyncHandler(async (req, res) => {
  const data = await dashboardService.getSeekerDashboard(req.user.id);
  sendSuccess(res, { message: 'Seeker dashboard fetched', data });
});

export const employerDashboard = asyncHandler(async (req, res) => {
  const data = await dashboardService.getEmployerDashboard(req.user.id);
  sendSuccess(res, { message: 'Employer dashboard fetched', data });
});

export const adminDashboard = asyncHandler(async (req, res) => {
  const data = await dashboardService.getAdminDashboard();
  sendSuccess(res, { message: 'Admin dashboard fetched', data });
});
