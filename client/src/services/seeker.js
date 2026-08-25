import api from './axios';

export const getProfile = () => api.get('/seeker/profile');
export const updateProfile = (payload) => api.put('/seeker/profile', payload);

export const uploadResume = (file) => {
  const formData = new FormData();
  formData.append('resume', file);
  return api.post('/seeker/resume', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
};

export const uploadAvatar = (file) => {
  const formData = new FormData();
  formData.append('avatar', file);
  return api.post('/seeker/avatar', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
};
