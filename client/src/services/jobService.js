import api from './axios';

/**
 * Fetch published jobs from NextNaukri API.
 * Backend route: GET /api/v1/jobs
 *
 * Supported params: q, location, category, industry, workMode, salaryMin, salaryMax
 */
export const fetchJobs = async (params = {}) => {
  const { data } = await api.get('/jobs', { params });
  return data?.data || [];
};

export const fetchJobById = async (id) => {
  const { data } = await api.get(`/jobs/${id}`);
  return data?.data;
};

export const listPublicJobs = (params) => api.get('/jobs', { params });
export const getPublicJob = (id) => api.get(`/jobs/${id}`);
export const listMyJobs = (params) => api.get('/jobs/mine', { params });
export const getManagedJob = (id) => api.get(`/jobs/manage/${id}`);
export const createJob = (payload) => api.post('/jobs', payload);
export const updateJob = (id, payload) => api.put(`/jobs/${id}`, payload);
export const updateJobStatus = (id, status) => api.patch(`/jobs/${id}/status`, { status });
export const deleteJob = (id) => api.delete(`/jobs/${id}`);
