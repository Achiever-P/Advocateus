// src/api/clientManagementApi.js
import axios from 'axios';

const BASE_URL = 'http://localhost:5001/api/v1';

// Create a new instance WITHOUT default Authorization
const api = axios.create({
  baseURL: BASE_URL,
  withCredentials: true, // needed for sending cookies
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add token dynamically before each request
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers['Authorization'] = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

export default {
  get: () => api.get('/clients'),
  getById: (id) => api.get(`/clients/${id}`),
  create: (data) => api.post('/clients', data),
  update: (id, data) => api.put(`/clients/${id}`, data),
  remove: (id) => {
    console.log('DELETE URL:', `/clients/${id}`);
    return api.delete(`/clients/${id}`);
  },
};
