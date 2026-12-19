import api from './axios';

export const listProductsApi = (params) => api.get('/products', { params });
export const getProductApi = (id) => api.get(`/products/${id}`);
export const createProductApi = (formData) =>
  api.post('/products', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
export const updateProductApi = (id, formData) =>
  api.put(`/products/${id}`, formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
export const deleteProductApi = (id) => api.delete(`/products/${id}`);
