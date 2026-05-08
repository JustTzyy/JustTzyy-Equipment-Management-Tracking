import api from './api';

export const getSales        = (status) => api.get('/sales', { params: { status } }).then((r) => r.data);
export const createSale      = (dto)    => api.post('/sales', dto).then((r) => r.data);
export const updateSaleStatus= (id, status) =>
  api.put(`/sales/${id}/status`, { status }).then((r) => r.data);
