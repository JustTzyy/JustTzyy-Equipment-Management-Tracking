import api from './api';

export const getInventory   = (params) => api.get('/inventory', { params }).then((r) => r.data);
export const createItem     = (dto)    => api.post('/inventory', dto).then((r) => r.data);
export const updateItem     = (id, dto)=> api.put(`/inventory/${id}`, dto).then((r) => r.data);
export const deleteItem     = (id)     => api.delete(`/inventory/${id}`);
