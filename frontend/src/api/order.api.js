import api from './axios';

export const placeOrderApi = (payload) => api.post('/orders', payload);
export const getMyOrdersApi = () => api.get('/orders/my');
export const getOrderByIdApi = (id) => api.get(`/orders/${id}`);
