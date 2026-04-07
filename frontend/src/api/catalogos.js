import api from './axios';

export const catalogosApi = {
  categorias: () => api.get('/categorias/'),
  etapas: () => api.get('/etapas/'),
  emprendedoresTodos: () => api.get('/emprendedores/?page_size=1000'),
};
