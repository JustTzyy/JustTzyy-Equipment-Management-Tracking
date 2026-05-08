import api from './api';

export const getEmployees    = ()        => api.get('/employees').then((r) => r.data);
export const createEmployee  = (dto)     => api.post('/employees', dto).then((r) => r.data);
export const updateEmployee  = (id, dto) => api.put(`/employees/${id}`, dto).then((r) => r.data);
export const deleteEmployee  = (id)      => api.delete(`/employees/${id}`);
