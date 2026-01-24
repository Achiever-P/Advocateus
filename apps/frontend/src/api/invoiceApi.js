// packages/common/api/invoiceApi.js

import axios from 'axios';

const getBaseURL = () => {
  if (typeof window !== 'undefined') {
    // Running in browser (frontend)
    return (
      process.env.REACT_APP_API_BASE_URL ||
      'http://localhost:5001/api/v1/invoices'
    );
  } else {
    // Running in Node.js (backend)
    return (
      process.env.BACKEND_API_BASE_URL || 'http://localhost:5001/api/invoices'
    );
  }
};

const BASE_URL = getBaseURL();

// Create a shared axios instance
const api = axios.create({
  baseURL: BASE_URL,
  headers: { 'Content-Type': 'application/json' },
  withCredentials: true,
});

api.interceptors.request.use(
  (config) => {
    const token =
      localStorage.getItem('accessToken') || localStorage.getItem('token');
    if (token) config.headers.Authorization = `Bearer ${token}`;
    return config;
  },
  (error) => Promise.reject(error)
);
// api.interceptors.request.use(
//   (config) => {
//     const token = localStorage.getItem('accessToken') || localStorage.getItem('token');
//     if (token) config.headers.Authorization = `Bearer ${token}`;
//     return config;
//   },
//   (error) => Promise.reject(error)
// );

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

let isLoggingOut = false;
// Handle 401 for frontend (browser only)
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const { config, response } = error;

    if (
      typeof window !== 'undefined' &&
      response?.status === 401 &&
      !config._retry &&
      !isLoggingOut
    ) {
      config._retry = true;
      const msg = response.data?.message || '';
      if (
        msg.toLowerCase().includes('token expired') ||
        msg.toLowerCase().includes('no token provided')
      ) {
        try {
          // Use the correct refresh endpoint for legal users
          const refreshRes = await axios.post(
            'http://localhost:5001/api/v1/auth/refresh-token',
            {},
            { withCredentials: true }
          );
          const newToken = refreshRes.data.accessToken;
          localStorage.setItem('accessToken', newToken);
          config.headers.Authorization = `Bearer ${newToken}`;
          return api(config);
        } catch (refreshError) {
          isLoggingOut = true;
          localStorage.removeItem('accessToken');
          window.location.href = '/login';
          return Promise.reject(refreshError);
        }
      }
    }

    return Promise.reject(error);
  }
);

export default api;
