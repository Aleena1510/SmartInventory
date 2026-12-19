import api from './axios';

export const registerApi = (payload) => api.post('/auth/register', payload);
export const verifyEmailApi = (token) => api.post(`/auth/verify/${token}`);
export const resendVerificationApi = (email) =>
  api.post('/auth/resend-verification', { email });
export const loginApi = (payload) => api.post('/auth/login', payload);
export const logoutApi = () => api.post('/auth/logout');
export const forgotPasswordApi = (email) =>
  api.post('/auth/forgot-password', { email });
export const resetPasswordApi = (token, password) =>
  api.post(`/auth/reset-password/${token}`, { password });

export const getMeApi = () => api.get('/users/me');
export const updateMeApi = (payload) => api.patch('/users/me', payload);
export const changePasswordApi = (payload) =>
  api.patch('/users/me/password', payload);
