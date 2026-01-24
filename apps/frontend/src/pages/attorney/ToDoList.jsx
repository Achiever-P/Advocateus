import React, { useEffect, useState } from 'react';
import {
  FaCalendar,
  FaCalendarAlt,
  FaCheck,
  FaChevronDown,
  FaChevronLeft,
  FaChevronRight,
  FaChevronUp,
  FaClock,
  FaEdit,
  FaExclamationTriangle,
  FaFlag,
  FaList,
  FaPlus,
  FaSave,
  FaSearch,
  FaTasks,
  FaTimes,
  FaTrash,
  FaUser,
} from 'react-icons/fa';
import { toast } from 'react-toastify';
import { taskApi } from '../../api/legal/taskApi';

const ToDoList = () => {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showAddForm, setShowAddForm] = useState(false);
  const [editingTask, setEditingTask] = useState(null);
  const [filterStatus, setFilterStatus] = useState('all');
  const [filterPriority, setFilterPriority] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [sortBy, setSortBy] = useState('dueDate');
  const [expandedTask, setExpandedTask] = useState(null);
  const [viewMode, setViewMode] = useState('list'); // 'list' or 'calendar'
  const [currentDate, setCurrentDate] = useState(new Date());
  const [processingTasks, setProcessingTasks] = useState(new Set()); // Track tasks being processed

  // New task form state
  const [newTask, setNewTask] = useState({
    title: '',
    description: '',
    priority: 'medium',
    dueDate: '',
    tags: [],
  });

  useEffect(() => {
    loadTasks();
  }, []);

  // Load tasks from backend API
  const loadTasks = async () => {
    try {
      setLoading(true);
      console.log('🔍 Loading tasks...');
      const response = await taskApi.getTasks();
      console.log('🔍 Tasks response:', response);
      // Handle different response structures
      const tasksData = response.data || response || [];
      setTasks(Array.isArray(tasksData) ? tasksData : []);
      setError(null);
    } catch (err) {
      console.error('❌ Error loading tasks:', err);
      console.error('❌ Error response:', err.response);
      console.error('❌ Error status:', err.response?.status);
      console.error('❌ Error data:', err.response?.data);
      setError('Failed to load tasks');
      toast.error('Failed to load tasks');
    } finally {
      setLoading(false);
    }
  };

  // Handle adding a new task
  const handleAddTask = async (e) => {
    e.preventDefault();

    // Validate required fields
    if (!newTask.title.trim()) {
      toast.error('Task title is required');
      return;
    }

    try {
      // Prepare task data
      const taskData = {
        ...newTask,
        title: newTask.title.trim(),
        description: newTask.description.trim(),
        tags: newTask.tags.filter((tag) => tag.trim()),
      };

      const response = await taskApi.createTask(taskData);
      const createdTask = response.data || response;
      setTasks((prev) => [createdTask, ...prev]);
      setNewTask({
        title: '',
        description: '',
        priority: 'medium',
        dueDate: '',
        tags: [],
      });
      setShowAddForm(false);
      toast.success('Task created successfully');
    } catch (err) {
      console.error('Error creating task:', err);
      const errorMessage =
        err.response?.data?.message || 'Failed to create task';
      toast.error(errorMessage);
    }
  };

  // Handle updating a task
  const handleUpdateTask = async (id, updatedData) => {
    try {
      const response = await taskApi.updateTask(id, updatedData);
      const updatedTask = response.data || response;
      setTasks((prev) =>
        prev.map((task) => (task._id === id ? updatedTask : task))
      );
      setEditingTask(null);
      toast.success('Task updated successfully');
    } catch (err) {
      console.error('Error updating task:', err);
      toast.error('Failed to update task');
    }
  };

  // Handle toggling task completion
  const handleTaskToggle = async (id) => {
    // Prevent multiple clicks
    if (processingTasks.has(id)) return;

    setProcessingTasks((prev) => new Set(prev).add(id));

    try {
      const response = await taskApi.toggleTaskStatus(id);
      const updatedTask = response.data || response;
      setTasks((prev) =>
        prev.map((task) => (task._id === id ? updatedTask : task))
      );
      toast.success(`Task ${updatedTask.status}`);
    } catch (err) {
      console.error('Error toggling task:', err);
      toast.error('Failed to update task status');
    } finally {
      setProcessingTasks((prev) => {
        const newSet = new Set(prev);
        newSet.delete(id);
        return newSet;
      });
    }
  };

  // Handle deleting a task
  const handleDeleteTask = async (id) => {
    if (!window.confirm('Are you sure you want to delete this task?')) {
      return;
    }

    // Prevent multiple clicks
    if (processingTasks.has(id)) return;

    setProcessingTasks((prev) => new Set(prev).add(id));

    try {
      await taskApi.deleteTask(id);
      setTasks((prev) => prev.filter((task) => task._id !== id));
      toast.success('Task deleted successfully');
    } catch (err) {
      console.error('Error deleting task:', err);
      toast.error('Failed to delete task');
    } finally {
      setProcessingTasks((prev) => {
        const newSet = new Set(prev);
        newSet.delete(id);
        return newSet;
      });
    }
  };

  // Handle editing a task
  const handleEditTask = (task) => {
    setEditingTask({ ...task });
  };

  // Handle saving edited task
  const handleSaveEdit = async () => {
    if (!editingTask) return;

    try {
      await handleUpdateTask(editingTask._id, editingTask);
      setEditingTask(null);
    } catch (err) {
      console.error('Error saving edit:', err);
      toast.error('Failed to update task');
    }
  };

  // Filter and sort tasks
  const filteredTasks = tasks
    .filter((task) => {
      if (filterStatus !== 'all' && task.status !== filterStatus) return false;
      if (filterPriority !== 'all' && task.priority !== filterPriority)
        return false;
      if (
        searchTerm &&
        !task.title.toLowerCase().includes(searchTerm.toLowerCase())
      )
        return false;
      return true;
    })
    .sort((a, b) => {
      switch (sortBy) {
        case 'dueDate':
          return new Date(a.dueDate) - new Date(b.dueDate);
        case 'priority':
          const priorityOrder = { high: 3, medium: 2, low: 1 };
          return priorityOrder[b.priority] - priorityOrder[a.priority];
        case 'created':
          return new Date(b.createdAt) - new Date(a.createdAt);
        default:
          return 0;
      }
    });

  const getPriorityColor = (priority) => {
    switch (priority) {
      case 'high':
        return '#ef4444';
      case 'medium':
        return '#f59e0b';
      case 'low':
        return '#22c55e';
      default:
        return '#6b7280';
    }
  };

  const getCategoryIcon = (category) => {
    switch (category) {
      case 'case-review':
        return '⚖️';
      case 'document-prep':
        return '📄';
      case 'client-communication':
        return '💬';
      case 'research':
        return '🔍';
      case 'court-appearance':
        return '🏛️';
      default:
        return '📋';
    }
  };

  const isOverdue = (dueDate, status) => {
    return status !== 'completed' && new Date(dueDate) < new Date();
  };

  const getStatusBorderColor = (task) => {
    if (isOverdue(task.dueDate, task.status)) return '#dc2626'; // red
    if (task.status === 'completed') return '#22c55e'; // green
    return '#2563eb'; // blue for pending, in-progress
  };

  // Calendar functions
  const getDaysInMonth = (date) => {
    return new Date(date.getFullYear(), date.getMonth() + 1, 0).getDate();
  };

  const getFirstDayOfMonth = (date) => {
    return new Date(date.getFullYear(), date.getMonth(), 1).getDay();
  };

  const getTasksForDate = (date) => {
    const dateStr = date.toISOString().split('T')[0];
    return filteredTasks.filter((task) => task.dueDate === dateStr);
  };

  const navigateMonth = (direction) => {
    setCurrentDate((prev) => {
      const newDate = new Date(prev);
      newDate.setMonth(prev.getMonth() + direction);
      return newDate;
    });
  };

  const renderCalendarView = () => {
    const daysInMonth = getDaysInMonth(currentDate);
    const firstDay = getFirstDayOfMonth(currentDate);
    const days = [];
    const monthNames = [
      'January',
      'February',
      'March',
      'April',
      'May',
      'June',
      'July',
      'August',
      'September',
      'October',
      'November',
      'December',
    ];

    // Empty cells for days before the first day of the month
    for (let i = 0; i < firstDay; i++) {
      days.push(<div key={`empty-${i}`} style={styles.calendarDay}></div>);
    }

    // Days of the month
    for (let day = 1; day <= daysInMonth; day++) {
      const date = new Date(
        currentDate.getFullYear(),
        currentDate.getMonth(),
        day
      );
      const tasksForDay = getTasksForDate(date);
      const isToday = date.toDateString() === new Date().toDateString();

      days.push(
        <div
          key={day}
          style={{
            ...styles.calendarDay,
            backgroundColor: isToday ? '#dbeafe' : 'white',
            border: isToday ? '2px solid #2563eb' : '1px solid #e5e7eb',
          }}
        >
          <div style={styles.calendarDayNumber}>{day}</div>
          <div style={styles.calendarTasks}>
            {tasksForDay.slice(0, 3).map((task) => (
              <div
                key={task._id}
                style={{
                  ...styles.calendarTask,
                  backgroundColor: getPriorityColor(task.priority),
                  opacity: task.status === 'completed' ? 0.5 : 1,
                }}
                title={task.title}
              >
                <span style={styles.calendarTaskIcon}>
                  {getCategoryIcon(task.category)}
                </span>
                <span style={styles.calendarTaskTitle}>
                  {task.title.substring(0, 15)}...
                </span>
              </div>
            ))}
            {tasksForDay.length > 3 && (
              <div style={styles.calendarMoreTasks}>
                +{tasksForDay.length - 3} more
              </div>
            )}
          </div>
        </div>
      );
    }

    return (
      <div style={styles.calendarContainer}>
        <div style={styles.calendarHeader}>
          <button
            onClick={() => navigateMonth(-1)}
            style={styles.calendarNavButton}
          >
            <FaChevronLeft />
          </button>
          <h3 style={styles.calendarTitle}>
            {monthNames[currentDate.getMonth()]} {currentDate.getFullYear()}
          </h3>
          <button
            onClick={() => navigateMonth(1)}
            style={styles.calendarNavButton}
          >
            <FaChevronRight />
          </button>
        </div>

        <div style={styles.calendarWeekDays}>
          {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((day) => (
            <div key={day} style={styles.calendarWeekDay}>
              {day}
            </div>
          ))}
        </div>

        <div style={styles.calendarGrid}>{days}</div>
      </div>
    );
  };

  // Inline styles objects
  const styles = {
    container: {
      maxWidth: 1200,
      margin: '0 auto',
      padding: 24,
      backgroundColor: '#f9fafb',
      minHeight: '100vh',
      fontFamily: "'Segoe UI', Tahoma, Geneva, Verdana, sans-serif",
    },
    headerCard: {
      backgroundColor: 'white',
      borderRadius: 8,
      boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
      border: '1px solid #d1d5db',
      padding: 24,
      marginBottom: 24,
    },
    headerTopRow: {
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      marginBottom: 16,
    },
    headerTitleGroup: {
      display: 'flex',
      alignItems: 'center',
      gap: 12,
    },
    titleText: {
      fontSize: 24,
      fontWeight: 'bold',
      color: '#111827',
      margin: 0,
    },
    headerActions: {
      display: 'flex',
      alignItems: 'center',
      gap: 12,
    },
    viewToggle: {
      display: 'flex',
      backgroundColor: '#f3f4f6',
      borderRadius: 8,
      padding: 4,
    },
    viewButton: (isActive) => ({
      padding: '8px 16px',
      borderRadius: 6,
      border: 'none',
      cursor: 'pointer',
      display: 'flex',
      alignItems: 'center',
      gap: 8,
      fontSize: 14,
      fontWeight: '500',
      backgroundColor: isActive ? '#2563eb' : 'transparent',
      color: isActive ? 'white' : '#6b7280',
      transition: 'all 0.3s ease',
    }),
    addButton: {
      backgroundColor: '#2563eb',
      color: 'white',
      padding: '8px 16px',
      borderRadius: 8,
      border: 'none',
      cursor: 'pointer',
      display: 'flex',
      alignItems: 'center',
      gap: 8,
      transition: 'background-color 0.3s ease',
    },
    summaryCard: {
      backgroundColor: 'white',
      borderRadius: 8,
      boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
      border: '1px solid #d1d5db',
      padding: 24,
      marginBottom: 24,
    },
    summaryTitle: {
      fontSize: 18,
      fontWeight: '600',
      color: '#111827',
      marginBottom: 16,
      display: 'flex',
      alignItems: 'center',
      gap: 8,
    },
    summaryGrid: {
      display: 'grid',
      gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))',
      gap: 24,
      textAlign: 'center',
    },
    summaryNumber: (color) => ({
      fontSize: 32,
      fontWeight: '700',
      color,
      marginBottom: 4,
    }),
    summaryLabel: {
      fontSize: 13,
      color: '#6b7280',
      fontWeight: '500',
    },
    filtersGrid: {
      display: 'grid',
      gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
      gap: 16,
    },
    inputSearchWrapper: {
      position: 'relative',
      width: '100%',
    },
    searchIcon: {
      position: 'absolute',
      left: 12,
      top: '50%',
      transform: 'translateY(-50%)',
      color: '#9ca3af',
      pointerEvents: 'none',
    },
    inputSearch: {
      width: '100%',
      paddingLeft: 36,
      paddingRight: 12,
      paddingTop: 8,
      paddingBottom: 8,
      borderRadius: 8,
      border: '1px solid #d1d5db',
      outline: 'none',
      fontSize: 14,
      boxSizing: 'border-box',
    },
    selectInput: {
      width: '100%',
      padding: '8px 12px',
      borderRadius: 8,
      border: '1px solid #d1d5db',
      fontSize: 14,
      outline: 'none',
      boxSizing: 'border-box',
      backgroundColor: 'white',
    },
    errorBox: {
      backgroundColor: '#fef2f2',
      border: '1px solid #fecaca',
      color: '#b91c1c',
      padding: '12px 16px',
      borderRadius: 8,
      marginBottom: 24,
    },
    modalOverlay: {
      position: 'fixed',
      inset: 0,
      backgroundColor: 'rgba(0,0,0,0.5)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      zIndex: 50,
      padding: 16,
    },
    modalContent: {
      backgroundColor: 'white',
      borderRadius: 8,
      boxShadow: '0 10px 15px rgba(0,0,0,0.2)',
      width: '100%',
      maxWidth: 600,
      maxHeight: '90vh',
      overflowY: 'auto',
      padding: 24,
      boxSizing: 'border-box',
    },
    modalTitle: {
      fontSize: 20,
      fontWeight: 'bold',
      marginBottom: 16,
      color: '#111827',
    },
    formGroup: {
      marginBottom: 16,
    },
    label: {
      display: 'block',
      fontSize: 14,
      fontWeight: '500',
      marginBottom: 4,
      color: '#374151',
    },
    input: {
      width: '100%',
      padding: '8px 12px',
      fontSize: 14,
      borderRadius: 8,
      border: '1px solid #d1d5db',
      outline: 'none',
      boxSizing: 'border-box',
    },
    textarea: {
      width: '100%',
      padding: '8px 12px',
      fontSize: 14,
      borderRadius: 8,
      border: '1px solid #d1d5db',
      outline: 'none',
      boxSizing: 'border-box',
      resize: 'vertical',
    },
    grid2cols: {
      display: 'grid',
      gridTemplateColumns: '1fr 1fr',
      gap: 16,
    },
    modalActions: {
      display: 'flex',
      justifyContent: 'flex-end',
      gap: 12,
      paddingTop: 16,
    },
    buttonCancel: {
      padding: '8px 16px',
      backgroundColor: '#f3f4f6',
      color: '#374151',
      borderRadius: 8,
      cursor: 'pointer',
      border: 'none',
      transition: 'background-color 0.3s ease',
    },
    buttonSave: {
      padding: '8px 16px',
      backgroundColor: '#2563eb',
      color: 'white',
      borderRadius: 8,
      cursor: 'pointer',
      border: 'none',
      display: 'flex',
      alignItems: 'center',
      gap: 8,
      transition: 'background-color 0.3s ease',
    },
    taskCard: (statusColor) => ({
      backgroundColor: 'white',
      borderRadius: 8,
      boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
      borderLeft: `4px solid ${statusColor}`,
      padding: 24,
      cursor: 'default',
      transition: 'box-shadow 0.3s ease',
      marginBottom: 16,
    }),
    flexBetween: {
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'flex-start',
      marginBottom: 12,
    },
    flexStart: {
      display: 'flex',
      alignItems: 'flex-start',
      gap: 12,
      flex: 1,
    },
    checkButton: (completed) => ({
      marginTop: 4,
      width: 20,
      height: 20,
      borderRadius: 6,
      borderWidth: 2,
      borderStyle: 'solid',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      cursor: 'pointer',
      borderColor: completed ? '#22c55e' : '#d1d5db',
      backgroundColor: completed ? '#22c55e' : 'transparent',
      color: 'white',
      transition: 'border-color 0.3s ease, background-color 0.3s ease',
      flexShrink: 0,
    }),
    taskTitle: (completed) => ({
      fontSize: 18,
      fontWeight: '600',
      color: completed ? '#6b7280' : '#111827',
      textDecoration: completed ? 'line-through' : 'none',
      margin: 0,
      flex: 1,
    }),
    priorityFlag: (color) => ({
      fontSize: 12,
      color: color,
      marginLeft: 8,
      flexShrink: 0,
      marginTop: 4,
    }),
    overdueIcon: {
      fontSize: 14,
      color: '#dc2626',
      marginLeft: 8,
      flexShrink: 0,
      marginTop: 4,
    },
    descriptionText: {
      color: '#4b5563',
      marginTop: 4,
      marginBottom: 8,
      fontSize: 14,
      whiteSpace: 'pre-wrap',
    },
    taskInfoRow: {
      display: 'flex',
      flexWrap: 'wrap',
      gap: 16,
      fontSize: 13,
      color: '#6b7280',
    },
    taskInfoItem: {
      display: 'flex',
      alignItems: 'center',
      gap: 4,
      whiteSpace: 'nowrap',
    },
    statusBadge: (status) => {
      const base = {
        padding: '2px 8px',
        borderRadius: 9999,
        fontSize: 10,
        fontWeight: '600',
        textTransform: 'capitalize',
        marginLeft: 8,
      };
      if (status === 'completed') {
        return { ...base, backgroundColor: '#dcfce7', color: '#15803d' };
      }
      if (status === 'in-progress') {
        return { ...base, backgroundColor: '#dbeafe', color: '#1e40af' };
      }
      // pending (yellow)
      return { ...base, backgroundColor: '#fef3c7', color: '#92400e' };
    },
    actionButtonsGroup: {
      display: 'flex',
      alignItems: 'center',
      gap: 8,
      marginLeft: 16,
      flexShrink: 0,
    },
    actionButton: {
      padding: 8,
      cursor: 'pointer',
      color: '#9ca3af',
      border: 'none',
      background: 'none',
      outline: 'none',
      transition: 'color 0.3s ease',
    },
    actionButtonEdit: {
      color: '#3b82f6',
    },
    actionButtonDelete: {
      color: '#ef4444',
    },
    expandedDetails: {
      marginTop: 16,
      paddingTop: 16,
      borderTop: '1px solid #e5e7eb',
      backgroundColor: '#f9fafb',
      marginLeft: -24,
      marginRight: -24,
      marginBottom: -24,
      borderBottomLeftRadius: 8,
      borderBottomRightRadius: 8,
      fontSize: 13,
      color: '#4b5563',
      display: 'grid',
      gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
      gap: 16,
    },
    // Calendar styles
    calendarContainer: {
      backgroundColor: 'white',
      borderRadius: 8,
      boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
      border: '1px solid #d1d5db',
      padding: 24,
    },
    calendarHeader: {
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      marginBottom: 24,
    },
    calendarNavButton: {
      padding: 8,
      backgroundColor: '#f3f4f6',
      border: 'none',
      borderRadius: 6,
      cursor: 'pointer',
      color: '#6b7280',
      transition: 'background-color 0.3s ease',
    },
    calendarTitle: {
      fontSize: 20,
      fontWeight: '600',
      color: '#111827',
      margin: 0,
    },
    calendarWeekDays: {
      display: 'grid',
      gridTemplateColumns: 'repeat(7, 1fr)',
      gap: 1,
      marginBottom: 8,
    },
    calendarWeekDay: {
      padding: '8px 4px',
      textAlign: 'center',
      fontSize: 12,
      fontWeight: '600',
      color: '#6b7280',
      backgroundColor: '#f9fafb',
    },
    calendarGrid: {
      display: 'grid',
      gridTemplateColumns: 'repeat(7, 1fr)',
      gap: 1,
      backgroundColor: '#e5e7eb',
    },
    calendarDay: {
      minHeight: 100,
      backgroundColor: 'white',
      padding: 4,
      border: '1px solid #e5e7eb',
      overflow: 'hidden',
    },
    calendarDayNumber: {
      fontSize: 12,
      fontWeight: '600',
      color: '#374151',
      marginBottom: 4,
    },
    calendarTasks: {
      display: 'flex',
      flexDirection: 'column',
      gap: 2,
    },
    calendarTask: {
      padding: '2px 4px',
      borderRadius: 3,
      fontSize: 9,
      color: 'white',
      display: 'flex',
      alignItems: 'center',
      gap: 2,
      cursor: 'pointer',
    },
    calendarTaskIcon: {
      fontSize: 8,
    },
    calendarTaskTitle: {
      overflow: 'hidden',
      textOverflow: 'ellipsis',
      whiteSpace: 'nowrap',
      flex: 1,
    },
    calendarMoreTasks: {
      fontSize: 8,
      color: '#6b7280',
      textAlign: 'center',
      padding: '1px 2px',
    },
  };

  // Loading spinner
  if (loading) {
    return (
      <div
        style={{
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          minHeight: '24rem',
        }}
      >
        <div
          style={{
            borderTopColor: 'transparent',
            borderWidth: 2,
            borderStyle: 'solid',
            borderRadius: '50%',
            width: 48,
            height: 48,
            borderColor: '#2563eb',
            animation: 'spin 1s linear infinite',
          }}
        />
        <style>{`@keyframes spin {100% {transform: rotate(360deg);}}`}</style>
      </div>
    );
  }

  return (
    <div style={styles.container}>
      {/* Header */}
      <div style={styles.headerCard}>
        <div style={styles.headerTopRow}>
          <div style={styles.headerTitleGroup}>
            <FaTasks style={{ color: '#2563eb', fontSize: 28 }} />
            <h1 style={styles.titleText}>Task Management</h1>
          </div>
          <div style={styles.headerActions}>
            <div style={styles.viewToggle}>
              <button
                onClick={() => setViewMode('list')}
                style={styles.viewButton(viewMode === 'list')}
              >
                <FaList /> List
              </button>
              <button
                onClick={() => setViewMode('calendar')}
                style={styles.viewButton(viewMode === 'calendar')}
              >
                <FaCalendar /> Calendar
              </button>
            </div>
            <button
              onClick={() => setShowAddForm(true)}
              style={styles.addButton}
              onMouseOver={(e) =>
                (e.currentTarget.style.backgroundColor = '#1d4ed8')
              }
              onMouseOut={(e) =>
                (e.currentTarget.style.backgroundColor = '#2563eb')
              }
            >
              <FaPlus /> Add Task
            </button>
          </div>
        </div>

        {/* Filters and Search - only show in list view */}
        {viewMode === 'list' && (
          <div style={styles.filtersGrid}>
            <div style={styles.inputSearchWrapper}>
              <FaSearch style={styles.searchIcon} />
              <input
                type="text"
                placeholder="Search tasks..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                style={styles.inputSearch}
              />
            </div>

            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              style={styles.selectInput}
            >
              <option value="all">All Status</option>
              <option value="pending">Pending</option>
              <option value="in-progress">In Progress</option>
              <option value="completed">Completed</option>
            </select>

            <select
              value={filterPriority}
              onChange={(e) => setFilterPriority(e.target.value)}
              style={styles.selectInput}
            >
              <option value="all">All Priority</option>
              <option value="high">High Priority</option>
              <option value="medium">Medium Priority</option>
              <option value="low">Low Priority</option>
            </select>

            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              style={styles.selectInput}
            >
              <option value="dueDate">Sort by Due Date</option>
              <option value="priority">Sort by Priority</option>
              <option value="created">Sort by Created</option>
            </select>
          </div>
        )}
      </div>

      {/* Task Summary - moved to top */}
      <div style={styles.summaryCard}>
        <h3 style={styles.summaryTitle}>
          <FaTasks style={{ color: '#2563eb' }} />
          Task Overview
        </h3>
        <div style={styles.summaryGrid}>
          <div>
            <div style={styles.summaryNumber('#2563eb')}>{tasks.length}</div>
            <div style={styles.summaryLabel}>Total Tasks</div>
          </div>
          <div>
            <div style={styles.summaryNumber('#f59e0b')}>
              {tasks.filter((t) => t.status === 'pending').length}
            </div>
            <div style={styles.summaryLabel}>Pending</div>
          </div>
          <div>
            <div style={styles.summaryNumber('#3b82f6')}>
              {tasks.filter((t) => t.status === 'in-progress').length}
            </div>
            <div style={styles.summaryLabel}>In Progress</div>
          </div>
          <div>
            <div style={styles.summaryNumber('#22c55e')}>
              {tasks.filter((t) => t.status === 'completed').length}
            </div>
            <div style={styles.summaryLabel}>Completed</div>
          </div>
          <div>
            <div style={styles.summaryNumber('#dc2626')}>
              {tasks.filter((t) => isOverdue(t.dueDate, t.status)).length}
            </div>
            <div style={styles.summaryLabel}>Overdue</div>
          </div>
        </div>
      </div>

      {/* Error Message */}
      {error && <div style={styles.errorBox}>{error}</div>}

      {/* Add Task Form */}
      {showAddForm && (
        <div style={styles.modalOverlay}>
          <div style={styles.modalContent}>
            <h2 style={styles.modalTitle}>Add New Task</h2>
            <form onSubmit={handleAddTask}>
              <div>
                <div style={styles.formGroup}>
                  <label style={styles.label}>Task Title *</label>
                  <input
                    type="text"
                    value={newTask.title}
                    onChange={(e) =>
                      setNewTask((prev) => ({ ...prev, title: e.target.value }))
                    }
                    style={styles.input}
                    required
                  />
                </div>

                <div style={styles.formGroup}>
                  <label style={styles.label}>Description</label>
                  <textarea
                    value={newTask.description}
                    onChange={(e) =>
                      setNewTask((prev) => ({
                        ...prev,
                        description: e.target.value,
                      }))
                    }
                    rows={3}
                    style={styles.textarea}
                  />
                </div>

                <div style={{ ...styles.grid2cols, marginBottom: 16 }}>
                  <div>
                    <label style={styles.label}>Priority</label>
                    <select
                      value={newTask.priority}
                      onChange={(e) =>
                        setNewTask((prev) => ({
                          ...prev,
                          priority: e.target.value,
                        }))
                      }
                      style={styles.selectInput}
                    >
                      <option value="low">Low</option>
                      <option value="medium">Medium</option>
                      <option value="high">High</option>
                    </select>
                  </div>

                  <div>
                    <label style={styles.label}>Due Date</label>
                    <input
                      type="date"
                      value={newTask.dueDate}
                      onChange={(e) =>
                        setNewTask((prev) => ({
                          ...prev,
                          dueDate: e.target.value,
                        }))
                      }
                      style={styles.input}
                    />
                  </div>
                </div>

                <div style={styles.modalActions}>
                  <button
                    type="button"
                    onClick={() => setShowAddForm(false)}
                    style={styles.buttonCancel}
                    onMouseOver={(e) =>
                      (e.currentTarget.style.backgroundColor = '#e5e7eb')
                    }
                    onMouseOut={(e) =>
                      (e.currentTarget.style.backgroundColor = '#f3f4f6')
                    }
                  >
                    <FaTimes /> Cancel
                  </button>
                  <button
                    type="submit"
                    style={styles.buttonSave}
                    onMouseOver={(e) =>
                      (e.currentTarget.style.backgroundColor = '#1d4ed8')
                    }
                    onMouseOut={(e) =>
                      (e.currentTarget.style.backgroundColor = '#2563eb')
                    }
                  >
                    <FaSave /> Save Task
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Main Content - List or Calendar View */}
      {viewMode === 'calendar' ? (
        renderCalendarView()
      ) : (
        <div>
          {filteredTasks.length === 0 ? (
            <div
              style={{
                textAlign: 'center',
                padding: 48,
                backgroundColor: 'white',
                borderRadius: 8,
                boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
                color: '#9ca3af',
                fontSize: 20,
              }}
            >
              <FaTasks style={{ marginBottom: 16, fontSize: 64 }} />
              <h3
                style={{ fontWeight: '600', marginBottom: 8, color: '#111827' }}
              >
                No tasks found
              </h3>
              <p>Create your first task to get started</p>
            </div>
          ) : (
            filteredTasks.map((task) => (
              <div
                key={task._id}
                style={styles.taskCard(getStatusBorderColor(task))}
                onMouseEnter={(e) =>
                  (e.currentTarget.style.boxShadow =
                    '0 4px 6px rgba(0,0,0,0.15)')
                }
                onMouseLeave={(e) =>
                  (e.currentTarget.style.boxShadow =
                    '0 1px 3px rgba(0,0,0,0.1)')
                }
              >
                {editingTask && editingTask._id === task._id ? (
                  <div>
                    <input
                      type="text"
                      value={editingTask.title}
                      onChange={(e) =>
                        setEditingTask((prev) => ({
                          ...prev,
                          title: e.target.value,
                        }))
                      }
                      style={{
                        ...styles.input,
                        fontSize: 18,
                        fontWeight: '600',
                        marginBottom: 8,
                      }}
                    />
                    <textarea
                      value={editingTask.description}
                      onChange={(e) =>
                        setEditingTask((prev) => ({
                          ...prev,
                          description: e.target.value,
                        }))
                      }
                      rows={2}
                      style={styles.textarea}
                    />
                    <div
                      style={{
                        display: 'flex',
                        gap: 16,
                        marginTop: 8,
                        marginBottom: 16,
                      }}
                    >
                      <select
                        value={editingTask.priority}
                        onChange={(e) =>
                          setEditingTask((prev) => ({
                            ...prev,
                            priority: e.target.value,
                          }))
                        }
                        style={styles.selectInput}
                      >
                        <option value="low">Low</option>
                        <option value="medium">Medium</option>
                        <option value="high">High</option>
                      </select>
                      <input
                        type="date"
                        value={editingTask.dueDate}
                        onChange={(e) =>
                          setEditingTask((prev) => ({
                            ...prev,
                            dueDate: e.target.value,
                          }))
                        }
                        style={styles.input}
                      />
                    </div>
                    <div style={styles.modalActions}>
                      <button
                        onClick={() => setEditingTask(null)}
                        style={styles.buttonCancel}
                        onMouseOver={(e) =>
                          (e.currentTarget.style.backgroundColor = '#e5e7eb')
                        }
                        onMouseOut={(e) =>
                          (e.currentTarget.style.backgroundColor = '#f3f4f6')
                        }
                      >
                        <FaTimes /> Cancel
                      </button>
                      <button
                        onClick={handleSaveEdit}
                        style={styles.buttonSave}
                        onMouseOver={(e) =>
                          (e.currentTarget.style.backgroundColor = '#1d4ed8')
                        }
                        onMouseOut={(e) =>
                          (e.currentTarget.style.backgroundColor = '#2563eb')
                        }
                      >
                        <FaSave /> Save
                      </button>
                    </div>
                  </div>
                ) : (
                  <div>
                    <div style={styles.flexBetween}>
                      <div style={styles.flexStart}>
                        <button
                          onClick={() => handleTaskToggle(task._id)}
                          disabled={processingTasks.has(task._id)}
                          style={styles.checkButton(
                            task.status === 'completed'
                          )}
                          aria-label={
                            task.status === 'completed'
                              ? 'Mark as pending'
                              : 'Mark as completed'
                          }
                          title={
                            task.status === 'completed'
                              ? 'Mark as pending'
                              : 'Mark as completed'
                          }
                        >
                          {task.status === 'completed' && (
                            <FaCheck style={{ fontSize: 12 }} />
                          )}
                        </button>

                        <div style={{ flex: 1 }}>
                          <div
                            style={{
                              display: 'flex',
                              alignItems: 'center',
                              gap: 8,
                              marginBottom: 4,
                            }}
                          >
                            <span style={{ fontSize: 20 }}>
                              {getCategoryIcon(task.category || 'general')}
                            </span>
                            <h3
                              style={styles.taskTitle(
                                task.status === 'completed'
                              )}
                            >
                              {task.title}
                            </h3>
                            <FaFlag
                              style={styles.priorityFlag(
                                getPriorityColor(task.priority)
                              )}
                            />
                            {isOverdue(task.dueDate, task.status) && (
                              <FaExclamationTriangle
                                style={styles.overdueIcon}
                                title="Task is overdue"
                              />
                            )}
                          </div>

                          {task.description && (
                            <p style={styles.descriptionText}>
                              {task.description}
                            </p>
                          )}

                          <div style={styles.taskInfoRow}>
                            <div style={styles.taskInfoItem}>
                              <FaCalendarAlt />
                              <span
                                style={
                                  isOverdue(task.dueDate, task.status)
                                    ? { color: '#dc2626', fontWeight: '600' }
                                    : {}
                                }
                              >
                                Due:{' '}
                                {task.dueDate
                                  ? new Date(task.dueDate).toLocaleDateString()
                                  : 'No due date'}
                              </span>
                            </div>
                            {task.estimatedHours && (
                              <div style={styles.taskInfoItem}>
                                <FaClock />
                                <span>{task.estimatedHours}h estimated</span>
                              </div>
                            )}
                            {task.assignedTo && (
                              <div style={styles.taskInfoItem}>
                                <FaUser />
                                <span>
                                  Assigned to: {task.assignedTo.email} (
                                  {task.assignedTo.role})
                                </span>
                              </div>
                            )}
                            <div style={styles.taskInfoItem}>
                              <span style={styles.statusBadge(task.status)}>
                                {task.status.replace('-', ' ')}
                              </span>
                            </div>
                          </div>
                        </div>
                      </div>

                      <div style={styles.actionButtonsGroup}>
                        <button
                          onClick={() =>
                            setExpandedTask(
                              expandedTask === task._id ? null : task._id
                            )
                          }
                          style={styles.actionButton}
                          title={
                            expandedTask === task._id
                              ? 'Collapse details'
                              : 'Expand details'
                          }
                        >
                          {expandedTask === task._id ? (
                            <FaChevronUp />
                          ) : (
                            <FaChevronDown />
                          )}
                        </button>
                        <button
                          onClick={() => handleEditTask(task)}
                          disabled={processingTasks.has(task._id)}
                          style={{
                            ...styles.actionButton,
                            ...styles.actionButtonEdit,
                          }}
                          title="Edit task"
                        >
                          <FaEdit />
                        </button>
                        <button
                          onClick={() => handleDeleteTask(task._id)}
                          disabled={processingTasks.has(task._id)}
                          style={{
                            ...styles.actionButton,
                            ...styles.actionButtonDelete,
                          }}
                          title="Delete task"
                        >
                          <FaTrash />
                        </button>
                      </div>
                    </div>

                    {expandedTask === task._id && (
                      <div style={styles.expandedDetails}>
                        <div>
                          <strong>Created:</strong>{' '}
                          {new Date(task.createdAt).toLocaleDateString()}
                        </div>
                        {task.category && (
                          <div>
                            <strong>Category:</strong>{' '}
                            {task.category
                              .replace('-', ' ')
                              .replace(/\b\w/g, (l) => l.toUpperCase())}
                          </div>
                        )}
                        <div>
                          <strong>Priority:</strong>
                          <span
                            style={{
                              color: getPriorityColor(task.priority),
                              marginLeft: 4,
                              textTransform: 'capitalize',
                            }}
                          >
                            {task.priority}
                          </span>
                        </div>
                        {task.completedAt && (
                          <div>
                            <strong>Completed:</strong>{' '}
                            {new Date(task.completedAt).toLocaleDateString()}
                          </div>
                        )}
                        {task.tags && task.tags.length > 0 && (
                          <div>
                            <strong>Tags:</strong> {task.tags.join(', ')}
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                )}
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
};

export default ToDoList;
