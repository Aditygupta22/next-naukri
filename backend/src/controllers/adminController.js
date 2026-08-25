import asyncHandler from '../utils/asyncHandler.js';
import { sendSuccess } from '../utils/response.js';
import * as adminService from '../services/adminService.js';
import * as dashboardService from '../services/dashboardService.js';

export const dashboard = asyncHandler(async (req, res) => {
  const data = await dashboardService.getAdminDashboard();
  sendSuccess(res, { message: 'Admin dashboard fetched', data });
});

export const listUsers = asyncHandler(async (req, res) => {
  const data = await adminService.listUsers(req.query);
  sendSuccess(res, { message: 'Users fetched', data });
});

export const listEmployers = asyncHandler(async (req, res) => {
  const data = await adminService.listEmployers(req.query);
  sendSuccess(res, { message: 'Employers fetched', data });
});

export const updateUserStatus = asyncHandler(async (req, res) => {
  const data = await adminService.updateUserStatus(req.params.id, req.body.status);
  sendSuccess(res, { message: 'User status updated', data });
});

export const updateEmployerApproval = asyncHandler(async (req, res) => {
  const data = await adminService.updateEmployerApproval(req.params.id, req.body.approvalStatus);
  sendSuccess(res, { message: 'Employer approval updated', data });
});

export const listJobs = asyncHandler(async (req, res) => {
  const data = await adminService.listJobs();
  sendSuccess(res, { message: 'Jobs fetched', data });
});

export const listInternships = asyncHandler(async (req, res) => {
  const data = await adminService.listInternships();
  sendSuccess(res, { message: 'Internships fetched', data });
});

export const updateJobStatus = asyncHandler(async (req, res) => {
  const data = await adminService.updateJobStatus(req.params.id, req.body.status);
  sendSuccess(res, { message: 'Job status updated', data });
});

export const updateInternshipStatus = asyncHandler(async (req, res) => {
  const data = await adminService.updateInternshipStatus(req.params.id, req.body.status);
  sendSuccess(res, { message: 'Internship status updated', data });
});

export const deleteJob = asyncHandler(async (req, res) => {
  const data = await adminService.deleteJob(req.params.id);
  sendSuccess(res, { message: 'Job removed', data });
});

export const deleteInternship = asyncHandler(async (req, res) => {
  const data = await adminService.deleteInternship(req.params.id);
  sendSuccess(res, { message: 'Internship removed', data });
});

export const getSeekerApplications = asyncHandler(async (req, res) => {
  const data = await adminService.getSeekerApplications(req.params.id, req.query);
  sendSuccess(res, { message: 'Seeker applications fetched', data });
});
