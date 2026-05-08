import api from './api';

export const getCheckouts = (params) =>
  api.get('/checkouts', { params }).then((r) => r.data);
export const checkout     = (dto)    => api.post('/checkouts', dto).then((r) => r.data);
export const returnKey    = (id)     => api.put(`/checkouts/${id}/return`).then((r) => r.data);
