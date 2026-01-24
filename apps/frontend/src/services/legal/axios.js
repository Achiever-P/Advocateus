import axios from 'axios';

const API_BASE = process.env.REACT_APP_API_URL || 'http://localhost:5001/api';

const api = axios.create({
  baseURL: API_BASE,
  withCredentials: true,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Attach CSRF token from localStorage (if available)
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers['Authorization'] = `Bearer ${token}`;
  }
  return config;
});

// Handle 401 globally
api.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('csrfToken');
      window.location.href = '/login';
    }
    return Promise.reject(err);
  }
);

// CSRF fetch utility
export const fetchCsrfToken = async () => {
  const res = await api.get('/api/csrf-token');
  const csrfToken = res.data.csrfToken;
  localStorage.setItem('csrfToken', csrfToken);
  api.defaults.headers['X-CSRF-Token'] = csrfToken;
  return csrfToken;
};

export default api;
