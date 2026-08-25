import api from './axios';

export const getProfile = () => api.get('/employer/profile');
export const updateProfile = (payload) => api.put('/employer/profile', payload);

export const uploadLogo = (file) => {
  const formData = new FormData();
  formData.append('logo', file);
  return api.post('/employer/logo', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
};
