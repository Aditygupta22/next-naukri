import api from './axios';

export const getDashboard = () => api.get('/admin/dashboard');
export const listUsers = (params) => api.get('/admin/users', { params });
export const getSeekerApplications = (id, params) => api.get(`/admin/users/${id}/applications`, { params });
export const listEmployers = (params) => api.get('/admin/employers', { params });
export const updateUserStatus = (id, status) => api.patch(`/admin/users/${id}/status`, { status });
export const updateEmployerApproval = (id, approvalStatus) =>
  api.patch(`/admin/employers/${id}/approval`, { approvalStatus });
export const listJobs = (params) => api.get('/admin/jobs', { params });
export const listInternships = (params) => api.get('/admin/internships', { params });
export const updateJobStatus = (id, status) => api.patch(`/admin/jobs/${id}/status`, { status });
export const updateInternshipStatus = (id, status) =>
  api.patch(`/admin/internships/${id}/status`, { status });
export const deleteJob = (id) => api.delete(`/admin/jobs/${id}`);
export const deleteInternship = (id) => api.delete(`/admin/internships/${id}`);
