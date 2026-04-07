import api from './axios';

export const emprendimientosApi = {
  listar: (params) => api.get('/emprendimientos/', { params }),
  obtener: (id) => api.get(`/emprendimientos/${id}/`),
  hojaVida: (id) => api.get(`/emprendimientos/${id}/hoja-vida/`),
  crear: (formData) => api.post('/emprendimientos/', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  }),
  actualizar: (id, formData) => api.put(`/emprendimientos/${id}/`, formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  }),
  eliminar: (id) => api.delete(`/emprendimientos/${id}/`),
};
