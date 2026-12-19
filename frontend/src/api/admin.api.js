import api from './axios';

export const getStatsApi = () => api.get('/admin/stats');
export const listAllOrdersApi = (params) => api.get('/admin/orders', { params });
export const updateOrderStatusApi = (id, status) =>
  api.patch(`/admin/orders/${id}/status`, { status });
export const listUsersApi = (params) => api.get('/admin/users', { params });
export const getUserDetailsApi = (id) => api.get(`/admin/users/${id}`);
export const toggleUserStatusApi = (id) =>
  api.patch(`/admin/users/${id}/status`);
export const deleteUserApi = (id) => api.delete(`/admin/users/${id}`);
