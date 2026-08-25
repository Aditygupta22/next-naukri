import api from './axios';

export const fetchInternships = async (params = {}) => {
  const { data } = await api.get('/internships', { params });
  return data?.data || [];
};

export const fetchInternshipById = async (id) => {
  const { data } = await api.get(`/internships/${id}`);
  return data?.data;
};

export const listPublicInternships = (params) => api.get('/internships', { params });
export const getPublicInternship = (id) => api.get(`/internships/${id}`);
export const listMyInternships = (params) => api.get('/internships/mine', { params });
export const getManagedInternship = (id) => api.get(`/internships/manage/${id}`);
export const createInternship = (payload) => api.post('/internships', payload);
export const updateInternship = (id, payload) => api.put(`/internships/${id}`, payload);
export const updateInternshipStatus = (id, status) =>
  api.patch(`/internships/${id}/status`, { status });
export const deleteInternship = (id) => api.delete(`/internships/${id}`);
