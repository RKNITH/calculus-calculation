import axios from 'axios';

const BASE_URL = import.meta.env.VITE_API_URL || '';

const api = axios.create({
  baseURL: BASE_URL,
  headers: { 'Content-Type': 'application/json' },
  timeout: 30000,
});

export const calculusAPI = {
  limit: (data) => api.post('/api/limit', data),
  differentiate: (data) => api.post('/api/differentiate', data),
  integrate: (data) => api.post('/api/integrate', data),
  definiteIntegrate: (data) => api.post('/api/definite-integrate', data),
  ode: (data) => api.post('/api/ode', data),
  pde: (data) => api.post('/api/pde', data),
  laplace: (data) => api.post('/api/laplace', data),
  inverseLaplace: (data) => api.post('/api/inverse-laplace', data),
  series: (data) => api.post('/api/series', data),
  simplify: (data) => api.post('/api/simplify', data),
  health: () => api.get('/api/health'),
};

export default api;
