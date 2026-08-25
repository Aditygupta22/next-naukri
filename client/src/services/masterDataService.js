import api from './axios';

export const searchMasterData = (entity, params) => api.get(`/master-data/${entity}/search`, { params });
export const listMasterData = (entity, params) => api.get(`/master-data/${entity}`, { params });
export const createMasterData = (entity, payload) => api.post(`/master-data/${entity}`, payload);
export const updateMasterData = (entity, id, payload) => api.put(`/master-data/${entity}/${id}`, payload);
export const deleteMasterData = (entity, id) => api.delete(`/master-data/${entity}/${id}`);

export const MASTER_DATA_ENTITIES = [
  { id: 'cities', label: 'Cities', hasState: true },
  { id: 'states', label: 'States' },
  { id: 'skills', label: 'Skills' },
  { id: 'industries', label: 'Industries' },
  { id: 'streams', label: 'Streams' },
  { id: 'courses', label: 'Courses' },
  { id: 'interests', label: 'Interests' },
];
