import api from './axios';

export const applyToJob = (jobId, payload = {}) => api.post(`/applications/jobs/${jobId}/apply`, payload);
export const applyToInternship = (internshipId, payload = {}) =>
  api.post(`/applications/internships/${internshipId}/apply`, payload);

export const getMyJobApplications = (params) => api.get('/applications/mine/jobs', { params });
export const getMyInternshipApplications = (params) => api.get('/applications/mine/internships', { params });

export const getJobApplicants = (jobId, params) => api.get(`/applications/jobs/${jobId}/applicants`, { params });
export const getInternshipApplicants = (internshipId, params) =>
  api.get(`/applications/internships/${internshipId}/applicants`, { params });

export const updateJobApplicationStatus = (applicationId, payload) =>
  api.patch(`/applications/jobs/${applicationId}/status`, payload);

export const updateInternshipApplicationStatus = (applicationId, payload) =>
  api.patch(`/applications/internships/${applicationId}/status`, payload);

export const APPLICATION_STATUSES = [
  'applied',
  'seen',
  'under_review',
  'shortlisted',
  'interview_scheduled',
  'hired',
  'rejected',
];
