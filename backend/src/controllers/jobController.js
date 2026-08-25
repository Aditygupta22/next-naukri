import asyncHandler from '../utils/asyncHandler.js';
import { sendSuccess } from '../utils/response.js';
import * as jobService from '../services/jobService.js';

export const createJob = asyncHandler(async (req, res) => {
  const data = await jobService.createJob(req.user.id, req.body);
  sendSuccess(res, { statusCode: 201, message: 'Job created', data });
});

export const updateJob = asyncHandler(async (req, res) => {
  const data = await jobService.updateJob(req.user.id, req.params.id, req.body);
  sendSuccess(res, { message: 'Job updated', data });
});

export const updateJobStatus = asyncHandler(async (req, res) => {
  const data = await jobService.updateJobStatus(req.user.id, req.params.id, req.body.status);
  sendSuccess(res, { message: 'Job status updated', data });
});

export const deleteJob = asyncHandler(async (req, res) => {
  const data = await jobService.deleteJob(req.user.id, req.params.id);
  sendSuccess(res, { message: 'Job deleted', data });
});

export const listMyJobs = asyncHandler(async (req, res) => {
  const data = await jobService.listEmployerJobs(req.user.id, req.query);
  sendSuccess(res, { message: 'Employer jobs fetched', data });
});

export const listPublicJobs = asyncHandler(async (req, res) => {
  const data = await jobService.listPublicJobs(req.query);
  sendSuccess(res, { message: 'Jobs fetched', data });
});

export const getPublicJob = asyncHandler(async (req, res) => {
  const data = await jobService.getJobById(req.params.id, { publicOnly: true });
  sendSuccess(res, { message: 'Job fetched', data });
});

export const getEmployerJob = asyncHandler(async (req, res) => {
  const job = await jobService.getJobById(req.params.id);
  if (job.employerId !== req.user.id && req.user.role !== 'admin') {
    const err = new Error('Not allowed');
    err.statusCode = 403;
    throw err;
  }
  sendSuccess(res, { message: 'Job fetched', data: job });
});
