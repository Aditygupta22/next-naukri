import { API_URL } from '@/config/api';

export const getBackendOrigin = () => API_URL.replace(/\/api\/v1\/?$/, '');

export const resolveAssetUrl = (path) => {
  if (!path) return '';
  if (path.startsWith('http://') || path.startsWith('https://')) return path;
  return `${getBackendOrigin()}${path.startsWith('/') ? path : `/${path}`}`;
};
