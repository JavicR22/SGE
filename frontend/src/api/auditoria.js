import api from './axios';

export const auditoriaApi = {
  listar: (params) => api.get('/auditoria/', { params }),
};
