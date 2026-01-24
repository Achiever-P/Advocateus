import axios from '../axios.js';

// Base path relative to axios baseURL (which is /api/v1)
const TASK_API_BASE = '/tasks';

export const taskApi = {
  // Get all tasks with optional filters
  getTasks: async (params = {}) => {
    console.log('🔍 TaskApi - Calling URL:', TASK_API_BASE);
    console.log('🔍 TaskApi - With params:', params);
    const response = await axios.get(TASK_API_BASE, { params });
    console.log('🔍 TaskApi - Response:', response);
    return response.data;
  },

  // Get a single task by ID
  getTaskById: async (id) => {
    const response = await axios.get(`${TASK_API_BASE}/${id}`);
    return response.data;
  },

  // Create a new task
  createTask: async (taskData) => {
    const response = await axios.post(TASK_API_BASE, taskData);
    return response.data;
  },

  // Update a task
  updateTask: async (id, taskData) => {
    const response = await axios.put(`${TASK_API_BASE}/${id}`, taskData);
    return response.data;
  },

  // Toggle task completion status
  toggleTaskStatus: async (id) => {
    const response = await axios.patch(`${TASK_API_BASE}/${id}/toggle`);
    return response.data;
  },

  // Delete a task
  deleteTask: async (id) => {
    const response = await axios.delete(`${TASK_API_BASE}/${id}`);
    return response.data;
  },

  // Get task statistics
  getTaskStats: async () => {
    const response = await axios.get(`${TASK_API_BASE}/stats`);
    return response.data;
  },
};

export default taskApi;
