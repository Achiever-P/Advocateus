import React, { useState, useEffect } from 'react';
import { useAuth } from '../../../hooks/client/useAuth';
import { useFetch } from '../../../hooks/client/useFetch';
import {
  Bell,
  CheckCircle,
  Clock,
  Calendar,
  Gavel,
  FileText,
} from 'lucide-react';
import '../../../styles/pages/notification.css';
import UserService from '../../../services/client/userService';
import ClientNavbar from '../../../components/navbars/ClientNavbar';

const NotificationPage = () => {
  const { user } = useAuth();
  const {
    data: notifications,
    loading,
    error,
    refetch,
  } = useFetch('/users/notifications');
  const [filter, setFilter] = useState('all');

  const markAsRead = async (id) => {
    try {
      await fetch(`/api/notifications/${id}/read`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
        },
      });
      refetch();
    } catch (err) {
      console.error('Error marking notification as read:', err);
    }
  };

  const markAllAsRead = async () => {
    try {
      await UserService.markAllNotificationsRead();
      if (notifications) {
        refetch();
      }
    } catch (err) {
      console.error('Error marking all notifications as read:', err);
    }
  };

  const getFilteredNotifications = () => {
    if (!notifications) return [];
    if (filter === 'all') return notifications;
    return notifications.filter((n) => n.type === filter);
  };

  const getNotificationIcon = (type) => {
    switch (type) {
      case 'appointment':
        return <Calendar className="notification-icon appointment" />;
      case 'case':
        return <Gavel className="notification-icon case" />;
      case 'message':
        return <FileText className="notification-icon message" />;
      case 'reminder':
        return <Clock className="notification-icon reminder" />;
      default:
        return <Bell className="notification-icon" />;
    }
  };

  const filteredNotifications = notifications ? getFilteredNotifications() : [];
  const unreadCount = notifications
    ? notifications.filter((n) => !n.read).length
    : 0;

  return (
    <>
      <div className="notifications-container">
        <div className="notifications-header">
          <h1>Notifications</h1>
          <div className="notification-actions">
            {unreadCount > 0 && (
              <button className="btn btn-secondary" onClick={markAllAsRead}>
                Mark all as read
              </button>
            )}
          </div>
        </div>

        <div className="notification-filters">
          <button
            className={`filter-btn ${filter === 'all' ? 'active' : ''}`}
            onClick={() => setFilter('all')}
          >
            All
          </button>
          <button
            className={`filter-btn ${filter === 'appointment' ? 'active' : ''}`}
            onClick={() => setFilter('appointment')}
          >
            Appointments
          </button>
          <button
            className={`filter-btn ${filter === 'case' ? 'active' : ''}`}
            onClick={() => setFilter('case')}
          >
            Case Updates
          </button>
          <button
            className={`filter-btn ${filter === 'message' ? 'active' : ''}`}
            onClick={() => setFilter('message')}
          >
            Messages
          </button>
          <button
            className={`filter-btn ${filter === 'reminder' ? 'active' : ''}`}
            onClick={() => setFilter('reminder')}
          >
            Reminders
          </button>
        </div>

        <div className="notifications-list">
          {loading ? (
            <div className="loading-spinner">Loading notifications...</div>
          ) : error ? (
            <div className="error-message">Failed to load notifications</div>
          ) : filteredNotifications.length === 0 ? (
            <div className="empty-notifications">
              <Bell size={48} />
              <p>No notifications to display</p>
            </div>
          ) : (
            filteredNotifications.map((notification) => (
              <div
                key={notification.id}
                className={`notification-item ${notification.read ? 'read' : 'unread'}`}
                // onClick={() => !notification.read && markAsRead(notification.id)} // Commented out for future use
              >
                <div className="notification-icon-container">
                  {getNotificationIcon(notification.type)}
                </div>
                <div className="notification-content">
                  <h3>{notification.title}</h3>
                  <p>{notification.message}</p>
                  <div className="notification-meta">
                    <span className="notification-time">
                      {new Date(notification.createdAt).toLocaleString()}
                    </span>
                    {!notification.read && (
                      <span className="unread-indicator">New</span>
                    )}
                  </div>
                </div>
                {!notification.read && (
                  <button
                    className="mark-read-btn"
                    onClick={(e) => {
                      e.stopPropagation();
                      markAsRead(notification.id);
                    }}
                  >
                    <CheckCircle size={20} />
                  </button>
                )}
              </div>
            ))
          )}
        </div>
      </div>
    </>
  );
};

export default NotificationPage;
