// front_end/src/utils/axiosInstance.js
import axios from 'axios';
//import { useAuth } from "../AuthContext"; // only if you need the token

const API_URL = process.env.REACT_APP_API_URL;

const instance = axios.create({ baseURL: API_URL });

instance.interceptors.request.use(async (config) => {
  // If you’re storing a JWT or some token in localStorage, you can do:
  const token = localStorage.getItem('your_jwt_key');
  if (token) {
    config.headers['Authorization'] = `Bearer ${token}`;
  }
  return config;
});

export default instance;
