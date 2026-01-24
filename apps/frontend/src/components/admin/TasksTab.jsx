import React, { useEffect, useState } from 'react';
import { toast } from 'react-toastify';
import api from '../../services/legal/axios.js';

const containerStyle = {
  maxWidth: '900px',
  margin: '40px auto',
  padding: '2.5rem 3.5rem',
  background: '#f8fafd',
  borderRadius: '18px',
  boxShadow: '0 4px 24px rgba(0,0,0,0.07)',
  width: '100%',
  boxSizing: 'border-box',
};

const formRowStyle = {
  display: 'flex',
  gap: '24px',
  marginBottom: '24px',
  flexWrap: 'wrap',
};

const labelStyle = {
  fontWeight: 600,
  marginBottom: '8px',
  display: 'block',
  fontSize: '1.05rem',
};

const inputStyle = {
  padding: '12px 16px',
  borderRadius: '8px',
  border: '1px solid #d1d5db',
  fontSize: '16px',
  width: '100%',
  boxSizing: 'border-box',
};

const buttonStyle = {
  background: 'linear-gradient(90deg, #2563eb 0%, #1e40af 100%)',
  color: '#fff',
  fontWeight: 700,
  fontSize: '18px',
  border: 'none',
  borderRadius: '8px',
  padding: '14px 44px',
  cursor: 'pointer',
  margin: '0 auto',
  display: 'block',
  marginTop: '24px',
  boxShadow: '0 2px 8px rgba(37,99,235,0.08)',
  letterSpacing: '0.5px',
};

const cardTitleStyle = {
  fontSize: '2.1rem',
  fontWeight: 700,
  marginBottom: '24px',
  display: 'flex',
  alignItems: 'center',
  gap: '12px',
};

const emptyTasksStyle = {
  textAlign: 'center',
  color: '#6b7280',
  fontSize: '1.15rem',
  padding: '48px 0',
};

const taskCardStyle = {
  background: '#fff',
  borderRadius: '14px',
  boxShadow: '0 2px 12px rgba(0,0,0,0.08)',
  padding: '22px 28px',
  display: 'flex',
  flexDirection: 'column',
  gap: '10px',
  border: '1px solid #e5e7eb',
};

function TasksTab({ lawyerId }) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [dueDate, setDueDate] = useState('');
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!lawyerId) return;
    setLoading(true);
    api
      .get(`/v1/lawyers/${lawyerId}/tasks`)
      .then((res) => setTasks(res.data))
      .catch((err) => toast.error('Failed to load tasks: ' + err.message))
      .finally(() => setLoading(false));
  }, [lawyerId]);

  // Change handleAssignTask to async
  const handleAssignTask = async (e) => {
    e.preventDefault();
    if (!title.trim() || !description.trim() || !dueDate) return;
    try {
      await api.post(`/v1/lawyers/${lawyerId}/tasks`, {
        title,
        description,
        dueDate,
      });
      toast.success(`Task “${title}” assigned!`);
      setTitle('');
      setDescription('');
      setDueDate('');
      const { data } = await api.get(`/v1/lawyers/${lawyerId}/tasks`);
      setTasks(data);
    } catch (err) {
      toast.error(
        'Failed to assign task: ' + (err.response?.data?.error || err.message)
      );
    }
  };

  if (loading)
    return (
      <div
        style={{
          textAlign: 'center',
          padding: '2rem',
          fontSize: '1.1rem',
          color: '#64748b',
        }}
      >
        Loading tasks…
      </div>
    );

  return (
    <div>
      <div style={containerStyle}>
        <div style={cardTitleStyle}>
          <span role="img" aria-label="assign">
            📝
          </span>{' '}
          Assign New Task
        </div>
        <form onSubmit={handleAssignTask}>
          <div style={formRowStyle}>
            <div style={{ flex: 1, minWidth: 200 }}>
              <label style={labelStyle}>Task Title</label>
              <input
                style={inputStyle}
                type="text"
                placeholder="Enter task title"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
              />
            </div>
            <div style={{ flex: 2, minWidth: 260 }}>
              <label style={labelStyle}>Description</label>
              <textarea
                style={{ ...inputStyle, minHeight: 48 }}
                placeholder="Enter task description"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
              />
            </div>
            <div style={{ flex: 1, minWidth: 160 }}>
              <label style={labelStyle}>Due Date</label>
              <input
                style={inputStyle}
                type="date"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
              />
            </div>
          </div>
          <button type="submit" style={buttonStyle}>
            Assign Task
          </button>
        </form>
      </div>

      <div style={{ ...containerStyle, marginTop: 40 }}>
        <div style={cardTitleStyle}>
          <span role="img" aria-label="tasks">
            📋
          </span>{' '}
          Existing Tasks
        </div>
        <hr style={{ margin: '16px 0 32px 0' }} />
        {tasks.length === 0 ? (
          <div style={emptyTasksStyle}>No tasks assigned yet.</div>
        ) : (
          <div
            style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}
          >
            {tasks.map((task) => (
              <div key={task._id || task.id} style={taskCardStyle}>
                <div style={{ fontWeight: 600, fontSize: '1.18rem' }}>
                  {task.title}
                </div>
                <div style={{ color: '#374151', fontSize: '1.05rem' }}>
                  {task.description}
                </div>
                <div
                  style={{
                    color: '#2563eb',
                    fontWeight: 500,
                    fontSize: '1rem',
                    marginTop: 6,
                  }}
                >
                  Due: {task.dueDate}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default TasksTab;
