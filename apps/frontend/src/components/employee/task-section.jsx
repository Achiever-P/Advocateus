// src/components/TasksSection.jsx

import React, { useState, useEffect } from 'react';
import { FaPlus, FaPen, FaTrash, FaCheck } from 'react-icons/fa';
import tasksApi from '../api/tasksApi';
import TaskModal from '../components/task-modal';

fetch('/api/task-section');

const TasksSection = () => {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [currentTask, setCurrentTask] = useState(null);
  const [progress, setProgress] = useState(0);

  // Fetch priority tasks on component mount
  useEffect(() => {
    fetchTasks();
  }, []);

  // Calculate progress when tasks change
  useEffect(() => {
    if (tasks.length > 0) {
      const completedTasks = tasks.filter((task) => task.completed).length;
      const calculatedProgress = Math.round(
        (completedTasks / tasks.length) * 100
      );
      setProgress(calculatedProgress);
    } else {
      setProgress(0);
    }
  }, [tasks]);

  // Fetch tasks from API
  const fetchTasks = async () => {
    try {
      setLoading(true);
      const data = await tasksApi.getPriorityTasks(5);
      setTasks(data);
      setError(null);
    } catch (err) {
      setError('Failed to load tasks. Please try again.');
      console.error('Error fetching tasks:', err);
    } finally {
      setLoading(false);
    }
  };

  // Toggle task completion
  const toggleTaskCompletion = async (taskId, isCompleted) => {
    try {
      await tasksApi.toggleTaskCompletion(taskId, !isCompleted);
      setTasks(
        tasks.map((task) =>
          task._id === taskId ? { ...task, completed: !isCompleted } : task
        )
      );
    } catch (err) {
      setError('Failed to update task. Please try again.');
      console.error('Error toggling task completion:', err);
    }
  };

  // Delete task
  const deleteTask = async (taskId) => {
    if (window.confirm('Are you sure you want to delete this task?')) {
      try {
        await tasksApi.deleteTask(taskId);
        setTasks(tasks.filter((task) => task._id !== taskId));
      } catch (err) {
        setError('Failed to delete task. Please try again.');
        console.error('Error deleting task:', err);
      }
    }
  };

  // Open modal for creating/editing task
  const openTaskModal = (task = null) => {
    setCurrentTask(task);
    setShowModal(true);
  };

  // Handle task save (create or update)
  const handleTaskSave = async (taskData) => {
    try {
      if (currentTask) {
        // Update existing task
        const updatedTask = await tasksApi.updateTask(
          currentTask._id,
          taskData
        );
        setTasks(
          tasks.map((task) =>
            task._id === currentTask._id ? updatedTask : task
          )
        );
      } else {
        // Create new task
        const newTask = await tasksApi.createTask(taskData);
        setTasks([...tasks, newTask]);
      }
      setShowModal(false);
    } catch (err) {
      setError('Failed to save task. Please try again.');
      console.error('Error saving task:', err);
    }
  };

  // Format due date for display
  const formatDueDate = (dateString) => {
    const date = new Date(dateString);
    const today = new Date();
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    if (date.toDateString() === today.toDateString()) {
      return 'Due today';
    } else if (date.toDateString() === tomorrow.toDateString()) {
      return 'Due tomorrow';
    } else {
      return `Due ${date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}`;
    }
  };

  return (
    <div className="dashboard-card tasks-card">
      <div className="card-header">
        <h3>Priority Tasks</h3>
        <div className="task-header-actions">
          <button
            className="btn-icon"
            onClick={() => openTaskModal()}
            title="Add new task"
          >
            <FaPlus />
          </button>
          <a href="/tasks" className="view-all">
            All Tasks
          </a>
        </div>
      </div>
      <div className="tasks-content">
        {loading ? (
          <div className="task-loading">
            <div className="spinner"></div>
            <p>Loading tasks...</p>
          </div>
        ) : error ? (
          <div className="task-error">{error}</div>
        ) : (
          <>
            <div className="task-progress">
              <div className="progress-info">
                <span>Overall Progress</span>
                <span>{progress}%</span>
              </div>
              <div className="progress-bar">
                <div
                  className="progress-fill"
                  style={{ width: `${progress}%` }}
                ></div>
              </div>
            </div>

            <div className="task-list">
              {tasks.length === 0 ? (
                <div className="no-tasks">
                  <p>No priority tasks at the moment.</p>
                  <button
                    className="btn btn-primary"
                    onClick={() => openTaskModal()}
                  >
                    <FaPlus /> Add Task
                  </button>
                </div>
              ) : (
                tasks.map((task) => (
                  <div className="task-item" key={task._id}>
                    <input
                      type="checkbox"
                      id={`task-${task._id}`}
                      checked={task.completed}
                      onChange={() =>
                        toggleTaskCompletion(task._id, task.completed)
                      }
                    />
                    <label htmlFor={`task-${task._id}`}>
                      <span className="task-title">{task.title}</span>
                      <span className="task-due">
                        {task.completed
                          ? 'Completed'
                          : formatDueDate(task.dueDate)}
                      </span>
                    </label>

                    <div className="task-actions">
                      <button
                        className="task-action-btn"
                        onClick={() => openTaskModal(task)}
                        title="Edit task"
                      >
                        <FaPen />
                      </button>
                      <button
                        className="task-action-btn"
                        onClick={() => deleteTask(task._id)}
                        title="Delete task"
                      >
                        <FaTrash />
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </>
        )}
      </div>

      {showModal && (
        <TaskModal
          task={currentTask}
          onClose={() => setShowModal(false)}
          onSave={handleTaskSave}
        />
      )}
    </div>
  );
};

export default TasksSection;
