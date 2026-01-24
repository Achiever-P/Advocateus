import axios from 'axios';

const BASE_URL = `${import.meta.env.VITE_API_BASE_URL || 'http://localhost:5001'}/api/v1/clients`;

const getClients = async () => {
  const res = await axios.get(BASE_URL);
  return res.data;
};

const getClientById = async (id) => {
  const res = await axios.get(`${BASE_URL}/${id}`);
  return res.data;
};

const createClient = async (client) => {
  const res = await axios.post(BASE_URL, client);
  return res.data;
};

const updateClient = async (id, updates) => {
  const res = await axios.put(`${BASE_URL}/${id}`, updates);
  return res.data;
};

const deleteClient = async (id) => {
  await axios.delete(`${BASE_URL}/${id}`);
};

export default {
  getClients,
  getClientById,
  createClient,
  updateClient,
  deleteClient,
};
