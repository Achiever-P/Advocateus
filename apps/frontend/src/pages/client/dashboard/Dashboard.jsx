import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  FaBell, FaCalendarCheck,
  FaClock,
  FaComments,
  FaFileContract,
  FaGavel,
  FaMoneyBillWave,
  FaPlus,
  FaSearch,
} from 'react-icons/fa';
import ReactModal from 'react-modal';
import { Link } from 'react-router-dom';
import { useAuth } from '../../../context/client/AuthContext';
import api from '../../../services/legal/axios';
import '../../../styles/pages/dashboard.css';

const Dashboard = () => {
  const { currentUser, loading: authLoading } = useAuth();
  const [upcomingAppointments, setUpcomingAppointments] = useState([]);

  const [activeCases, setActiveCases] = useState([]);

  const [notifications, setNotifications] = useState([]);
  const [notificationsLoading, setNotificationsLoading] = useState(true);
  const [notificationsError, setNotificationsError] = useState(null);
  const [showNotifications, setShowNotifications] = useState(false);

  const [isChatOpen, setIsChatOpen] = useState(false);
  const [lawyerId, setLawyerId] = useState(null);

  // Add loading state for UI consistency
  const [isInitializing, setIsInitializing] = useState(true);

  // Fetch notifications
  const fetchNotifications = async () => {
    try {
      setNotificationsLoading(true);
      setNotificationsError(null);
      const response = await api.get('/notifications');
      setNotifications(response.data);
    } catch (err) {
      console.error('Error fetching notifications:', err);
      setNotificationsError('Failed to load notifications');
    } finally {
      setNotificationsLoading(false);
    }
  };

  // Fetch notifications on component mount
  useEffect(() => {
    fetchNotifications();
  }, []);

  // Function to find the lawyer ID for this client
  const findLawyerId = async () => {
    try {
      if (!currentUser?.email) {
        console.log('❌ No current user email available');
        return;
      }

      console.log('🔍 Finding lawyer for client email:', currentUser.email);

      // First, find the client document to get the associated lawyer
      const clientResponse = await api.get(
        `/clients?email=${currentUser.email}`
      );

      if (clientResponse.data && clientResponse.data.length > 0) {
        const client = clientResponse.data[0];
        console.log('✅ Found client:', client._id, client.name, client.email);

        if (client.associated_lawyers && client.associated_lawyers.length > 0) {
          const lawyerId = client.associated_lawyers[0];
          console.log('✅ Found associated lawyer ID:', lawyerId);
          setLawyerId(lawyerId);
          return;
        }
      }

      console.log('❌ No associated lawyer found for client');
    } catch (error) {
      console.error('❌ Error finding lawyer:', error);
    }
  };

  // Find lawyer when component mounts and handle initialization
  useEffect(() => {
    const initializeDashboard = async () => {
      if (currentUser) {
        await findLawyerId();
      }
      // Add small delay to prevent flash of loading state on refresh
      setTimeout(() => {
        setIsInitializing(false);
      }, 100);
    };

    if (!authLoading) {
      initializeDashboard();
    }
  }, [currentUser, authLoading]);

  const markNotificationAsRead = async (id) => {
    try {
      await api.patch(`/notifications/${id}/read`);
      setNotifications((prev) =>
        prev.map((notification) =>
          notification._id === id
            ? { ...notification, read: true }
            : notification
        )
      );
    } catch (err) {
      console.error('Error marking notification as read:', err);
    }
  };

  const markAllNotificationsAsRead = async () => {
    try {
      await api.patch('/notifications/mark-all-read');
      setNotifications((prev) =>
        prev.map((notification) => ({ ...notification, read: true }))
      );
    } catch (err) {
      console.error('Error marking all notifications as read:', err);
    }
  };

  const navigate = useNavigate();

  const handleChatClick = () => {
    navigate('/dashboard/messages');
  };

  const unreadCount = notifications.filter((n) => !n.read).length;

  // Get full name properly
  const getFullName = () => {
    if (!currentUser) return 'Client';

    const firstName = currentUser.firstName || '';
    const lastName = currentUser.lastName || '';

    if (firstName && lastName) {
      return `${firstName} ${lastName}`;
    } else if (firstName) {
      return firstName;
    } else if (lastName) {
      return lastName;
    } else {
      return 'Client';
    }
  };

  // Show consistent loading state while initializing
  if (authLoading || isInitializing) {
    return (
      <div className="dashboard-loading">
        <div className="spinner-large"></div>
        <p>Loading dashboard...</p>
      </div>
    );
  }

  // Show loading state if currentUser is not available yet
  if (!currentUser) {
    return (
      <div className="dashboard-loading">
        <div className="spinner-large"></div>
        <p>Loading user session...</p>
      </div>
    );
  }

  return (
    <>
      <div className="dashboard-container">
        {/* Dashboard Header - Fixed spacing and layout */}
        <div className="dashboard-header">
          <div className="header-content">
            <div className="welcome-section">
              <h1>Welcome back, {getFullName()}!</h1>
              <p>Here's what's happening with your legal matters today.</p>
            </div>

            <div className="header-actions">
              <button className="chat-btn" onClick={handleChatClick}>
                <FaComments />
                <span>Chat</span>
              </button>
            </div>
          </div>
        </div>

        {/* Quick Actions Section - Moved to top */}
        <div
          className="dashboard-card quick-links"
          style={{ marginBottom: '2rem' }}
        >
          <div className="card-header">
            <h3>Quick Actions</h3>
          </div>
          <div className="card-content">
            <div className="quick-links-grid">
              <Link to="/find-lawyers" className="quick-link">
                <div className="quick-link-icon">
                  <FaSearch />
                </div>
                <span>Find Lawyers</span>
              </Link>
              <Link to="/dashboard/documents" className="quick-link">
                <div className="quick-link-icon">
                  <FaFileContract />
                </div>
                <span>Documents</span>
              </Link>
              <Link to="/causelist" className="quick-link">
                <div className="quick-link-icon">
                  <FaGavel />
                </div>
                <span>Causelist</span>
              </Link>
              <Link to="/dashboard/payments" className="quick-link">
                <div className="quick-link-icon">
                  <FaMoneyBillWave />
                </div>
                <span>Make Payment</span>
              </Link>
              <Link to="/book-appointment" className="quick-link">
                <div className="quick-link-icon">
                  <FaCalendarCheck />
                </div>
                <span>Book Appointment</span>
              </Link>
            </div>
          </div>
        </div>

        {/* Quick Stats Section */}
        <div className="quick-stats">
          <div className="stat-card">
            <div className="stat-icon">
              <FaCalendarCheck />
            </div>
            <div className="stat-content">
              <h3>{upcomingAppointments.length}</h3>
              <p>Upcoming Appointments</p>
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-icon">
              <FaGavel />
            </div>
            <div className="stat-content">
              <h3>{activeCases.length}</h3>
              <p>Active Cases</p>
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-icon">
              <FaBell />
            </div>
            <div className="stat-content">
              <h3>{unreadCount}</h3>
              <p>Unread Notifications</p>
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-icon">
              <FaMoneyBillWave />
            </div>
            <div className="stat-content">
              <h3>0</h3>
              <p>Total Payments</p>
            </div>
          </div>
        </div>

        {/* Main Dashboard Grid */}
        <div className="dashboard-grid">
          <div className="dashboard-card">
            <div className="card-header">
              <h3>
                <FaCalendarCheck /> Upcoming Events
              </h3>
              <Link to="/dashboard/events" className="view-all">
                View All
              </Link>
            </div>
            <div className="card-content">
              {upcomingAppointments.length > 0 ? (
                <ul className="appointment-list">
                  {upcomingAppointments.map((appointment) => (
                    <li key={appointment.id} className="appointment-item">
                      <div className="appointment-details">
                        <h4>{appointment.lawyer}</h4>
                        <p className="specialty">{appointment.specialty}</p>
                        <div className="appointment-meta">
                          <span className="meta-item">
                            <FaCalendarCheck />{' '}
                            {new Date(appointment.date).toLocaleDateString()}
                          </span>
                          <span className="meta-item">
                            <FaClock /> {appointment.time}
                          </span>
                        </div>
                      </div>
                      <div
                        className={`appointment-status status-${appointment.status || ''}`}
                      >
                        {appointment.status || ''}
                      </div>
                    </li>
                  ))}
                </ul>
              ) : (
                <div className="empty-state">
                  <FaCalendarCheck className="empty-icon" />
                  <p>No upcoming Events</p>
                </div>
              )}
            </div>
          </div>

          <div className="dashboard-card">
            <div className="card-header">
              <h3>
                <FaGavel /> Active Cases
              </h3>
              <Link to="/dashboard/cases" className="view-all">
                View All
              </Link>
            </div>
            <div className="card-content">
              {activeCases.length > 0 ? (
                <ul className="case-list">
                  {activeCases.map((caseItem) => (
                    <li key={caseItem.id} className="case-item">
                      <div className="case-details">
                        <h4>{caseItem.title}</h4>
                        <p className="lawyer-name">Lawyer: {caseItem.lawyer}</p>
                        <div className="case-meta">
                          <span className="meta-item">
                            <FaFileContract /> {caseItem.caseNumber}
                          </span>
                          <span className="meta-item">
                            <FaCalendarCheck /> Next hearing:{' '}
                            {caseItem.nextHearing}
                          </span>
                        </div>
                      </div>
                      <div
                        className={`case-status status-${caseItem.status.toLowerCase().replace(' ', '-')}`}
                      >
                        {caseItem.status}
                      </div>
                    </li>
                  ))}
                </ul>
              ) : (
                <div className="empty-state">
                  <FaGavel className="empty-icon" />
                  <p>No active cases</p>
                  <Link to="/dashboard/new-case" className="btn btn-primary">
                    <FaPlus /> New Case
                  </Link>
                </div>
              )}
            </div>
          </div>

          <div className="dashboard-card payment-history full-width">
            <div className="card-header">
              <h3>
                <FaMoneyBillWave /> Recent Payments
              </h3>
              <Link to="/dashboard/billing" className="view-all">
                View All
              </Link>
            </div>
            <div className="card-content">
              <div className="table-wrapper">
                <table className="payment-table">
                  <thead>
                    <tr>
                      <th>Service</th>
                      <th>Date</th>
                      <th>Amount</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody></tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      </div>

      <ReactModal
        isOpen={isChatOpen}
        onRequestClose={() => setIsChatOpen(false)}
        ariaHideApp={false}
        style={{ overlay: { zIndex: 1000 } }}
      >
        {/* {lawyerId && <ChatRoomPage lawyerId={lawyerId} onClose={() => setIsChatOpen(false)} />} */}
      </ReactModal>
    </>
  );
};

export default Dashboard;
