import api from './axios';

export const listCategoriesApi = () => api.get('/categories');
export const createCategoryApi = (payload) => api.post('/categories', payload);
export const updateCategoryApi = (id, payload) =>
  api.put(`/categories/${id}`, payload);
export const deleteCategoryApi = (id) => api.delete(`/categories/${id}`);
