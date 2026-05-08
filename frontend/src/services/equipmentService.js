import api from './api';

export const getEquipment    = ()        => api.get('/equipment').then((r) => r.data);
export const getEquipmentById= (id)      => api.get(`/equipment/${id}`).then((r) => r.data);
export const getLocations    = ()        => api.get('/equipment/locations').then((r) => r.data);
export const createEquipment = (dto)     => api.post('/equipment', dto).then((r) => r.data);
export const updateEquipment = (id, dto) => api.put(`/equipment/${id}`, dto).then((r) => r.data);
export const updateLocation  = (id, dto) => api.put(`/equipment/${id}/location`, dto);
export const deleteEquipment = (id)      => api.delete(`/equipment/${id}`);
