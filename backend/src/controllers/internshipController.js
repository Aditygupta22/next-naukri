import asyncHandler from '../utils/asyncHandler.js';
import { sendSuccess } from '../utils/response.js';
import * as internshipService from '../services/internshipService.js';

export const createInternship = asyncHandler(async (req, res) => {
  const data = await internshipService.createInternship(req.user.id, req.body);
  sendSuccess(res, { statusCode: 201, message: 'Internship created', data });
});

export const updateInternship = asyncHandler(async (req, res) => {
  const data = await internshipService.updateInternship(req.user.id, req.params.id, req.body);
  sendSuccess(res, { message: 'Internship updated', data });
});

export const updateInternshipStatus = asyncHandler(async (req, res) => {
  const data = await internshipService.updateInternshipStatus(req.user.id, req.params.id, req.body.status);
  sendSuccess(res, { message: 'Internship status updated', data });
});

export const deleteInternship = asyncHandler(async (req, res) => {
  const data = await internshipService.deleteInternship(req.user.id, req.params.id);
  sendSuccess(res, { message: 'Internship deleted', data });
});

export const listMyInternships = asyncHandler(async (req, res) => {
  const data = await internshipService.listEmployerInternships(req.user.id, req.query);
  sendSuccess(res, { message: 'Employer internships fetched', data });
});

export const listPublicInternships = asyncHandler(async (req, res) => {
  const data = await internshipService.listPublicInternships(req.query);
  sendSuccess(res, { message: 'Internships fetched', data });
});

export const getPublicInternship = asyncHandler(async (req, res) => {
  const data = await internshipService.getInternshipById(req.params.id, { publicOnly: true });
  sendSuccess(res, { message: 'Internship fetched', data });
});

export const getEmployerInternship = asyncHandler(async (req, res) => {
  const internship = await internshipService.getInternshipById(req.params.id);
  if (internship.employerId !== req.user.id && req.user.role !== 'admin') {
    const err = new Error('Not allowed');
    err.statusCode = 403;
    throw err;
  }
  sendSuccess(res, { message: 'Internship fetched', data: internship });
});
