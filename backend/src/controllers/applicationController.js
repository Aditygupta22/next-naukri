import asyncHandler from '../utils/asyncHandler.js';
import { sendSuccess } from '../utils/response.js';
import * as applicationService from '../services/applicationService.js';

export const applyToJob = asyncHandler(async (req, res) => {
  const data = await applicationService.applyToJob(req.user.id, req.params.id, req.body);
  sendSuccess(res, { statusCode: 201, message: 'Applied to job successfully', data });
});

export const applyToInternship = asyncHandler(async (req, res) => {
  const data = await applicationService.applyToInternship(req.user.id, req.params.id, req.body);
  sendSuccess(res, { statusCode: 201, message: 'Applied to internship successfully', data });
});

export const myJobApplications = asyncHandler(async (req, res) => {
  const data = await applicationService.listSeekerJobApplications(req.user.id, req.query);
  sendSuccess(res, { message: 'Job applications fetched', data });
});

export const myInternshipApplications = asyncHandler(async (req, res) => {
  const data = await applicationService.listSeekerInternshipApplications(req.user.id, req.query);
  sendSuccess(res, { message: 'Internship applications fetched', data });
});

export const jobApplicants = asyncHandler(async (req, res) => {
  const data = await applicationService.listJobApplicants(req.user.id, req.params.id, req.query);
  sendSuccess(res, { message: 'Applicants fetched', data });
});

export const internshipApplicants = asyncHandler(async (req, res) => {
  const data = await applicationService.listInternshipApplicants(req.user.id, req.params.id, req.query);
  sendSuccess(res, { message: 'Applicants fetched', data });
});

export const updateJobApplicationStatus = asyncHandler(async (req, res) => {
  const data = await applicationService.updateJobApplicationStatus(
    req.user.id,
    req.params.id,
    req.body.status,
    req.body.notes
  );
  sendSuccess(res, { message: 'Application status updated', data });
});

export const updateInternshipApplicationStatus = asyncHandler(async (req, res) => {
  const data = await applicationService.updateInternshipApplicationStatus(
    req.user.id,
    req.params.id,
    req.body.status,
    req.body.notes
  );
  sendSuccess(res, { message: 'Application status updated', data });
});
