import api from './api';

export const getTasks = (params) => api.get('/tasks', { params }).then((r) => r.data.tasks);
export const getTask = (id) => api.get(`/tasks/${id}`).then((r) => r.data.task);
export const createTask = (body) => api.post('/tasks', body).then((r) => r.data.task);
export const updateTask = (id, body) => api.patch(`/tasks/${id}`, body).then((r) => r.data.task);
export const deleteTask = (id) => api.delete(`/tasks/${id}`);
export const uploadAttachment = (id, file) => {
  const fd = new FormData();
  fd.append('file', file);
  return api.post(`/tasks/${id}/attachments`, fd).then((r) => r.data.task);
};
export const deleteAttachment = (id, attId) =>
  api.delete(`/tasks/${id}/attachments/${attId}`).then((r) => r.data.task);
export const summarise = (id) => api.post(`/tasks/${id}/summarise`).then((r) => r.data.summary);
export const askDocs = (id, question) => api.post(`/tasks/${id}/ask`, { question }).then((r) => r.data);
export const getUsers = (page = 1) => api.get('/admin/users', { params: { page } }).then((r) => r.data);
