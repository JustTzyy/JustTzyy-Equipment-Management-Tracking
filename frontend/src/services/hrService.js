import api from './api';

export const getEmployees    = ()        => api.get('/employees').then((r) => r.data);
export const createEmployee  = (dto)     => api.post('/employees', dto).then((r) => r.data);
export const updateEmployee  = (id, dto) => api.put(`/employees/${id}`, dto).then((r) => r.data);
export const deleteEmployee  = (id)      => api.delete(`/employees/${id}`);

export const getUsers        = ()        => api.get('/users').then((r) => r.data);
export const createUser      = (dto)     => api.post('/users', dto).then((r) => r.data);
export const updateUserRole  = (id, role) => api.put(`/users/${id}/approve`, { role }).then((r) => r.data);
