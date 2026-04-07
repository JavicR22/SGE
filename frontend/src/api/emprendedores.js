import api from './axios';

export const emprendedoresApi = {
  listar: (params) => api.get('/emprendedores/', { params }),
  obtener: (id) => api.get(`/emprendedores/${id}/`),
  crear: (data) => api.post('/emprendedores/', data),
  actualizar: (id, data) => api.put(`/emprendedores/${id}/`, data),
  eliminar: (id) => api.delete(`/emprendedores/${id}/`),
};
