// src/api/tasksApi.js

import axios from 'axios';

// Base URL should be set based on your environment
const BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:3001/api';

const tasksApi = {
  // Get all tasks for current user
  getAllTasks: async () => {
    try {
      const response = await axios.get(`${BASE_URL}/tasks`, {
        headers: {
          Authorization: `Bearer ${localStorage.getItem('authToken')}`,
        },
      });
      return response.data;
    } catch (error) {
      console.error('Error fetching tasks:', error);
      throw error;
    }
  },

  // Get task by ID
  getTaskById: async (taskId) => {
    try {
      const response = await axios.get(`${BASE_URL}/tasks/${taskId}`, {
        headers: {
          Authorization: `Bearer ${localStorage.getItem('authToken')}`,
        },
      });
      return response.data;
    } catch (error) {
      console.error(`Error fetching task with ID ${taskId}:`, error);
      throw error;
    }
  },

  // Create a new task
  createTask: async (taskData) => {
    try {
      const response = await axios.post(`${BASE_URL}/tasks`, taskData, {
        headers: {
          Authorization: `Bearer ${localStorage.getItem('authToken')}`,
          'Content-Type': 'application/json',
        },
      });
      return response.data;
    } catch (error) {
      console.error('Error creating task:', error);
      throw error;
    }
  },

  // Update an existing task
  updateTask: async (taskId, taskData) => {
    try {
      const response = await axios.put(
        `${BASE_URL}/tasks/${taskId}`,
        taskData,
        {
          headers: {
            Authorization: `Bearer ${localStorage.getItem('authToken')}`,
            'Content-Type': 'application/json',
          },
        }
      );
      return response.data;
    } catch (error) {
      console.error(`Error updating task with ID ${taskId}:`, error);
      throw error;
    }
  },

  // Toggle task completion status
  toggleTaskCompletion: async (taskId, isCompleted) => {
    try {
      const response = await axios.patch(
        `${BASE_URL}/tasks/${taskId}/toggle`,
        { completed: isCompleted },
        {
          headers: {
            Authorization: `Bearer ${localStorage.getItem('authToken')}`,
            'Content-Type': 'application/json',
          },
        }
      );
      return response.data;
    } catch (error) {
      console.error(
        `Error toggling completion for task with ID ${taskId}:`,
        error
      );
      throw error;
    }
  },

  // Delete a task
  deleteTask: async (taskId) => {
    try {
      const response = await axios.delete(`${BASE_URL}/tasks/${taskId}`, {
        headers: {
          Authorization: `Bearer ${localStorage.getItem('authToken')}`,
        },
      });
      return response.data;
    } catch (error) {
      console.error(`Error deleting task with ID ${taskId}:`, error);
      throw error;
    }
  },

  // Get priority tasks (for dashboard)
  getPriorityTasks: async (limit = 5) => {
    try {
      const response = await axios.get(
        `${BASE_URL}/tasks/priority?limit=${limit}`,
        {
          headers: {
            Authorization: `Bearer ${localStorage.getItem('authToken')}`,
          },
        }
      );
      return response.data;
    } catch (error) {
      console.error('Error fetching priority tasks:', error);
      throw error;
    }
  },
};

export default tasksApi;
