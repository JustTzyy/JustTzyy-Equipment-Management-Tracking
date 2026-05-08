import api from './api';

export const getUsers     = ()              => api.get('/users').then((r) => r.data);
export const approveUser  = (id, role)      =>
  api.put(`/users/${id}/approve`, { role }).then((r) => r.data);
