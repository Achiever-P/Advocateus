import axios from '../axios.js';

const TASK_API_BASE = '/api/v1/tasks';

export const clientTaskApi = {
  // Get all tasks for the current client
  getTasks: async (params = {}) => {
    const response = await axios.get(TASK_API_BASE, { params });
    return response.data;
  },

  // Get a single task by ID
  getTaskById: async (id) => {
    const response = await axios.get(`${TASK_API_BASE}/${id}`);
    return response.data;
  },

  // Create a new task (clients can only create tasks for themselves)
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

  // Delete a task (only if created by the client)
  deleteTask: async (id) => {
    const response = await axios.delete(`${TASK_API_BASE}/${id}`);
    return response.data;
  },

  // Get task statistics for the client
  getTaskStats: async () => {
    const response = await axios.get(`${TASK_API_BASE}/stats`);
    return response.data;
  },
};

export default clientTaskApi;
