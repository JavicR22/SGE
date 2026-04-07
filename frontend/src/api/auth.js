import api from './axios';
import axios from 'axios';

const BASE = import.meta.env.VITE_API_URL || 'http://localhost:8000/api';

export const authApi = {
  login: (credentials) =>
    axios.post(`${BASE}/auth/login/`, credentials),

  logout: (refreshToken) =>
    api.post('/auth/logout/', { refresh: refreshToken }),

  forgotPassword: (email) =>
    axios.post(`${BASE}/auth/forgot-password/`, { email }),

  resetPassword: (data) =>
    axios.post(`${BASE}/auth/reset-password/`, data),

  changePassword: (data) =>
    api.put('/auth/change-password/', data),
};
