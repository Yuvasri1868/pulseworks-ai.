import axios from 'axios';

const api = axios.create({ baseURL: '/api/v1', withCredentials: true });

// Attach Bearer token too (cookie is the primary mechanism)
api.interceptors.request.use((cfg) => {
  const t = localStorage.getItem('token');
  if (t) cfg.headers.Authorization = `Bearer ${t}`;
  return cfg;
});

export const errMsg = (e, fallback = 'Something went wrong') =>
  e?.response?.data?.message || fallback;

export default api;
