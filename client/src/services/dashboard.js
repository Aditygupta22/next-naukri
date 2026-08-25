import api from './axios';

export const getSeekerDashboard = () => api.get('/dashboard/seeker');
export const getEmployerDashboard = () => api.get('/dashboard/employer');
export const getAdminDashboard = () => api.get('/dashboard/admin');
