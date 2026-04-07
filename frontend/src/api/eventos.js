import api from './axios';

export const eventosApi = {
  listar: (params) => api.get('/eventos/', { params }),
  obtener: (id) => api.get(`/eventos/${id}/`),
  crear: (data) => api.post('/eventos/', data),
  actualizar: (id, data) => api.put(`/eventos/${id}/`, data),
  eliminar: (id) => api.delete(`/eventos/${id}/`),
  vincularEmprendimientos: (id, emprendimiento_ids) =>
    api.post(`/eventos/${id}/emprendimientos/`, { emprendimiento_ids }),
  desvincularEmprendimiento: (eventoId, empId) =>
    api.delete(`/eventos/${eventoId}/emprendimientos/${empId}/`),
  reporteExcel: (id) =>
    api.get(`/eventos/${id}/reporte/excel/`, { responseType: 'blob' }),
  reportePdf: (id) =>
    api.get(`/eventos/${id}/reporte/pdf/`, { responseType: 'blob' }),
};
