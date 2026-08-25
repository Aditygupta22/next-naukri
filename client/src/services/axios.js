import axios from 'axios';
import { API_URL } from '@/config/api';

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

api.interceptors.request.use((config) => {
  if (typeof window !== 'undefined') {
    const token = localStorage.getItem('nn_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (typeof window !== 'undefined' && error.response?.status === 401) {
      const isAuthRoute = window.location.pathname.startsWith('/login')
        || window.location.pathname.startsWith('/register')
        || window.location.pathname.startsWith('/verify-email')
        || window.location.pathname.startsWith('/forgot-password')
        || window.location.pathname.startsWith('/reset-password');

      if (!isAuthRoute) {
        localStorage.removeItem('nn_token');
        localStorage.removeItem('nn_user');
        window.location.href = '/login';
      }
    }
    return Promise.reject(error);
  }
);

export default api;
