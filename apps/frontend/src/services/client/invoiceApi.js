// src/services/api/invoiceApi.js

import axios from 'axios';

// Set your backend URL here (change if deployed)
const BASE_URL = 'http://localhost:5001/api/invoices';

const api = axios.create({
  baseURL: BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add an interceptor to attach the token before every request
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('authToken'); // ✅ Get your JWT token
    if (token) {
      config.headers['Authorization'] = `Bearer ${token}`; // ✅ Attach token
    }
    return config;
  },
  (error) => Promise.reject(error)
);

export default api;
