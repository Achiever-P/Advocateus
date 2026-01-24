// src/components/NotificationsTab.jsx
import { useEffect, useState } from 'react';
import { FaBell, FaExclamationTriangle } from 'react-icons/fa';
import { toast } from 'react-toastify';
import axios from '../../services/legal/axios';

export default function NotificationsTab({ lawyerId }) {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState({
    title: '',
    message: '',
    isUrgent: false,
  });
  const [error, setError] = useState(null);

  useEffect(() => {
    setError(null);
    if (!lawyerId) {
      setError('No lawyer selected.');
      setLoading(false);
      return;
    }
    const load = async () => {
      setLoading(true);
      setError(null);
      try {
        const { data } = await axios.get(
          `/v1/lawyers/${lawyerId}/notifications`
        );
        setNotifications(data);
      } catch (err) {
        setError(
          err.response?.status === 403
            ? 'You do not have permission to view notifications for this lawyer.'
            : err.response?.data?.error ||
                err.message ||
                'Failed to load notifications.'
        );
        setNotifications([]);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [lawyerId]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.title || !form.message) return;
    try {
      await axios.post(`/v1/lawyers/${lawyerId}/notifications`, form);
      toast.success(`Notification “${form.title}” sent!`);
      setForm({ title: '', message: '', isUrgent: false });
      const { data } = await axios.get(`/lawyers/${lawyerId}/notifications`);
      setNotifications(data);
      setError(null);
    } catch (err) {
      toast.error(
        'Failed to send notification: ' +
          (err.response?.data?.error || err.message)
      );
      setError(
        err.response?.status === 403
          ? 'You do not have permission to send notifications for this lawyer.'
          : err.response?.data?.error ||
              err.message ||
              'Failed to send notification.'
      );
    }
  };

  if (loading)
    return (
      <div style={{ padding: '2rem', textAlign: 'center' }}>
        <FaBell size={32} color="#2563eb" style={{ marginBottom: 8 }} />
        <div>Loading notifications…</div>
      </div>
    );

  if (error) {
    return (
      <div
        style={{
          color: 'red',
          background: '#fff3f3',
          border: '1px solid #fbb',
          padding: 24,
          borderRadius: 12,
          margin: '24px 0',
          maxWidth: 600,
          marginLeft: 'auto',
          marginRight: 'auto',
        }}
      >
        <h3 style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <FaExclamationTriangle color="#e53e3e" /> Error
        </h3>
        <p>{error}</p>
      </div>
    );
  }

  return (
    <div style={{ maxWidth: 600, margin: '0 auto', padding: '0 0 2rem 0' }}>
      {/* Notification Form Card */}
      <div
        style={{
          background: '#fff',
          borderRadius: 16,
          boxShadow: '0 2px 12px rgba(30,64,175,0.07)',
          padding: '2rem',
          marginBottom: '2.5rem',
        }}
      >
        <h3
          style={{
            fontSize: '1.3rem',
            fontWeight: 600,
            marginBottom: 18,
            color: '#1a365d',
            letterSpacing: 0.2,
          }}
        >
          Send Notification
        </h3>
        <form onSubmit={handleSubmit}>
          <div style={{ marginBottom: 18 }}>
            <label
              style={{
                fontWeight: 500,
                fontSize: '1rem',
                marginBottom: 4,
                display: 'block',
              }}
            >
              Title
            </label>
            <input
              type="text"
              style={{
                width: '100%',
                padding: '10px 12px',
                border: '1.5px solid #e2e8f0',
                borderRadius: 8,
                fontSize: '1rem',
                marginTop: 4,
                marginBottom: 0,
                outline: 'none',
              }}
              placeholder="Enter notification title"
              value={form.title}
              onChange={(e) =>
                setForm((f) => ({ ...f, title: e.target.value }))
              }
              required
            />
          </div>
          <div style={{ marginBottom: 18 }}>
            <label
              style={{
                fontWeight: 500,
                fontSize: '1rem',
                marginBottom: 4,
                display: 'block',
              }}
            >
              Message
            </label>
            <textarea
              style={{
                width: '100%',
                padding: '10px 12px',
                border: '1.5px solid #e2e8f0',
                borderRadius: 8,
                fontSize: '1rem',
                marginTop: 4,
                outline: 'none',
                resize: 'vertical',
                minHeight: 70,
              }}
              rows={4}
              placeholder="Enter your message"
              value={form.message}
              onChange={(e) =>
                setForm((f) => ({ ...f, message: e.target.value }))
              }
              required
            />
          </div>
          <div
            style={{
              marginBottom: 18,
              display: 'flex',
              alignItems: 'center',
              gap: 10,
            }}
          >
            <input
              type="checkbox"
              style={{ width: 18, height: 18, accentColor: '#e53e3e' }}
              checked={form.isUrgent}
              onChange={(e) =>
                setForm((f) => ({ ...f, isUrgent: e.target.checked }))
              }
            />
            <span style={{ fontSize: '0.98rem' }}>
              Mark as{' '}
              <span style={{ color: '#e53e3e', fontWeight: 600 }}>urgent</span>
            </span>
          </div>
          <button
            type="submit"
            style={{
              background: '#2563eb',
              color: '#fff',
              padding: '10px 28px',
              border: 'none',
              borderRadius: 8,
              fontWeight: 600,
              fontSize: '1.08rem',
              boxShadow: '0 2px 8px rgba(30,64,175,0.08)',
              cursor: 'pointer',
              transition: 'background 0.2s',
            }}
          >
            Send Notification
          </button>
        </form>
      </div>

      {/* Notifications List Card */}
      <div
        style={{
          background: '#fff',
          borderRadius: 16,
          boxShadow: '0 2px 12px rgba(30,64,175,0.07)',
          padding: '2rem',
        }}
      >
        <h3
          style={{
            fontSize: '1.2rem',
            fontWeight: 600,
            marginBottom: 18,
            color: '#1a365d',
            letterSpacing: 0.2,
            display: 'flex',
            alignItems: 'center',
            gap: 8,
          }}
        >
          <FaBell color="#2563eb" /> Existing Notifications
        </h3>
        {notifications.length === 0 ? (
          <div
            style={{ textAlign: 'center', color: '#64748b', padding: '2rem 0' }}
          >
            <FaBell size={36} style={{ opacity: 0.3, marginBottom: 8 }} />
            <div style={{ fontSize: '1.08rem' }}>
              No notifications sent yet.
            </div>
          </div>
        ) : (
          <ul
            style={{
              listStyle: 'none',
              padding: 0,
              margin: 0,
              display: 'flex',
              flexDirection: 'column',
              gap: 18,
            }}
          >
            {notifications.map((n) => (
              <li
                key={n._id}
                style={{
                  border: '1.5px solid #e2e8f0',
                  borderRadius: 10,
                  padding: '1.1rem 1.2rem',
                  background: '#f9fafb',
                  transition: 'box-shadow 0.2s',
                  boxShadow: '0 1px 4px rgba(30,64,175,0.04)',
                  position: 'relative',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 6,
                }}
              >
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: 12,
                  }}
                >
                  <strong style={{ fontSize: '1.08rem', color: '#1a365d' }}>
                    {n.title}
                  </strong>
                  {n.isUrgent && (
                    <span
                      style={{
                        fontSize: '0.85rem',
                        fontWeight: 700,
                        color: '#e53e3e',
                        background: '#fff5f5',
                        border: '1.5px solid #e53e3e',
                        borderRadius: 6,
                        padding: '2px 10px',
                        display: 'flex',
                        alignItems: 'center',
                        gap: 4,
                        letterSpacing: 0.2,
                      }}
                    >
                      <FaExclamationTriangle style={{ marginRight: 2 }} />{' '}
                      URGENT
                    </span>
                  )}
                </div>
                <div
                  style={{
                    fontSize: '1rem',
                    color: '#374151',
                    marginTop: 2,
                    marginBottom: 2,
                  }}
                >
                  {n.message}
                </div>
                <div
                  style={{
                    fontSize: '0.93rem',
                    color: '#64748b',
                    marginTop: 2,
                  }}
                >
                  Sent on {new Date(n.createdAt).toLocaleString()}
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
