import api from './api';

export const getSites    = ()        => api.get('/sites').then((r) => r.data);
export const getSiteById = (id)      => api.get(`/sites/${id}`).then((r) => r.data);
export const createSite  = (dto)     => api.post('/sites', dto).then((r) => r.data);
export const updateSite  = (id, dto) => api.put(`/sites/${id}`, dto).then((r) => r.data);
export const deleteSite  = (id)      => api.delete(`/sites/${id}`);
