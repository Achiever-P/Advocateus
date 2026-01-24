// src/utils/axiosInstance.js
import axios from 'axios';
import { getAuth, getIdToken } from 'firebase/auth';

const API_URL = process.env.REACT_APP_API_URL;

const instance = axios.create({ baseURL: API_URL });

instance.interceptors.request.use(async (config) => {
  const auth = getAuth();
  const user = auth.currentUser;
  if (user) {
    const token = await getIdToken(user);
    config.headers['Authorization'] = `Bearer ${token}`;
  }
  return config;
});

export default instance;
