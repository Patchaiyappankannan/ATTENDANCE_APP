import axios from 'axios';

const defaultApi = import.meta.env.DEV ? 'http://localhost:5000/api' : 'https://attendanceapi-ten.vercel.app/api';
const API = import.meta.env.VITE_API_URL || defaultApi;
const api = axios.create({ baseURL: API });

api.interceptors.request.use((cfg) => {
  const t = localStorage.getItem('token');
  if (t) cfg.headers.Authorization = `Bearer ${t}`;
  return cfg;
});

api.interceptors.response.use(
  (r) => r,
  (err) => {
    const url = err.config?.url || '';
    if (err.response?.status === 401 && !url.includes('/auth/login') && !url.includes('/company/setup')) {
      localStorage.clear();
      window.location.href = '/login';
    }
    return Promise.reject(err);
  }
);

export const errMsg = (e) => e?.response?.data?.message || e?.message || 'Something went wrong';
// logo / photo urls are stored as /uploads/xxx on the backend
export const assetUrl = (p) => (p ? (p.startsWith('http') ? p : API.replace(/\/api$/, '') + p) : undefined);
export default api;
