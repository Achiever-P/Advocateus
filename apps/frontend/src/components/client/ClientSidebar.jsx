import React, { useState, useEffect, useCallback } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  FaHome,
  FaCalendarAlt,
  FaFileAlt,
  FaComments,
  FaUser,
  FaCog,
  FaSignOutAlt,
  FaQuestionCircle,
  FaChevronDown,
  FaChevronRight,
  FaGavel,
  FaMoneyBillWave,
  FaBook,
  FaBell,
  FaSearch,
  FaChevronLeft,
} from 'react-icons/fa';
import { useAuth } from '../../context/client/AuthContext';
import AU_logo from '../../assets/client assets/images/AU-Logo.png';
import './ClientSidebar.css';

const isMobile = () => window.innerWidth <= 768;

const ClientSidebar = ({ isOpen, onToggle }) => {
  const location = useLocation();
  const navigate = useNavigate();
  const { currentUser, logout } = useAuth();

  // Initialize expanded sections from localStorage or defaults
  const [expandedSections, setExpandedSections] = useState(() => {
    try {
      const saved = localStorage.getItem('clientSidebarExpandedSections');
      return saved
        ? JSON.parse(saved)
        : {
            main: true,
            cases: true,
            appointments: true,
            communication: false,
            documents: false,
            billing: false,
            tools: false,
          };
    } catch (error) {
      console.warn('Failed to load sidebar state from localStorage:', error);
      return {
        main: true,
        cases: true,
        appointments: true,
        communication: false,
        documents: false,
        billing: false,
        tools: false,
      };
    }
  });

  const [mobile, setMobile] = useState(isMobile());

  // Responsive: update on resize
  useEffect(() => {
    const handleResize = () => {
      const newMobile = isMobile();
      setMobile(newMobile);

      // Auto-close sidebar on mobile if it's open
      if (newMobile && isOpen) {
        onToggle();
      }
    };

    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, [isOpen, onToggle]);

  // Close sidebar on Esc (mobile)
  useEffect(() => {
    if (!mobile || !isOpen) return;

    const handleKey = (e) => {
      if (e.key === 'Escape') {
        onToggle();
      }
    };

    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [mobile, isOpen, onToggle]);

  // Close on backdrop click (mobile)
  const handleBackdrop = useCallback(
    (e) => {
      if (e.target.classList.contains('sidebar-backdrop')) {
        onToggle();
      }
    },
    [onToggle]
  );

  const toggleSection = (section) => {
    setExpandedSections((prev) => {
      const isCurrentlyOpen = !!prev[section];
      // FAQ-style accordion: close all, then open only clicked (or close if already open)
      const nextState = Object.keys(prev).reduce((acc, key) => {
        acc[key] = false;
        return acc;
      }, {});
      nextState[section] = !isCurrentlyOpen;

      try {
        localStorage.setItem(
          'clientSidebarExpandedSections',
          JSON.stringify(nextState)
        );
      } catch (error) {
        console.warn('Failed to save sidebar state to localStorage:', error);
      }

      return nextState;
    });
  };

  const isActive = (path) => location.pathname === path;
  const isActiveSection = (paths) =>
    paths.some((path) => location.pathname.startsWith(path));

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const navigationItems = [
    {
      title: 'Main',
      items: [
        {
          label: 'Dashboard',
          icon: <FaHome />,
          path: '/dashboard',
          badge: null,
        },
      ],
    },
    {
      title: 'Cases',
      items: [
        { label: 'My Cases', icon: <FaFileAlt />, path: '/dashboard/cases' },
        { label: 'New Case', icon: <FaGavel />, path: '/dashboard/new-case' },
      ],
    },
    {
      title: 'Appointments',
      items: [
        {
          label: 'My Appointments',
          icon: <FaCalendarAlt />,
          path: '/dashboard/appointments',
        },
        {
          label: 'Book Appointment',
          icon: <FaCalendarAlt />,
          path: '/book-appointment',
        },
        {
          label: 'Calendar',
          icon: <FaCalendarAlt />,
          path: '/dashboard/calendar',
        },
      ],
    },
    {
      title: 'Communication',
      items: [
        { label: 'Messages', icon: <FaBell />, path: '/dashboard/messages' },
        { label: 'Notifications', icon: <FaBell />, path: '/notifications' },
      ],
    },
    {
      title: 'Documents',
      items: [
        { label: 'My Documents', icon: <FaFileAlt />, path: '/documents' },
      ],
    },
    {
      title: 'Billing',
      items: [
        {
          label: 'Invoices',
          icon: <FaMoneyBillWave />,
          path: '/dashboard/billing',
        },
        {
          label: 'Payments',
          icon: <FaMoneyBillWave />,
          path: '/dashboard/payments',
        },
      ],
    },
  ];

  // Avatar fallback: initials
  const getInitials = () => {
    if (currentUser?.firstName && currentUser?.lastName) {
      return `${currentUser.firstName[0]}${currentUser.lastName[0]}`.toUpperCase();
    }
    if (currentUser?.fullName) {
      return currentUser.fullName
        .split(' ')
        .map((n) => n[0])
        .join('')
        .slice(0, 2)
        .toUpperCase();
    }
    return 'C';
  };

  // Get user display name
  const getUserDisplayName = () => {
    if (currentUser?.firstName && currentUser?.lastName) {
      return `${currentUser.firstName} ${currentUser.lastName}`;
    }
    if (currentUser?.fullName) {
      return currentUser.fullName;
    }
    return 'Client User';
  };

  // Sidebar classes - always render, never conditionally hide
  const sidebarClass = [
    'client-sidebar',
    mobile ? 'mobile-overlay' : '',
    isOpen ? 'open' : 'closed',
  ].join(' ');

  return (
    <>
      {/* Mobile backdrop - only show when mobile and open */}
      {mobile && isOpen && (
        <div
          className="sidebar-backdrop"
          onClick={handleBackdrop}
          aria-label="Close sidebar"
          tabIndex={-1}
        />
      )}

      {/* Main sidebar - ALWAYS render, never conditionally hide */}
      <nav
        className={sidebarClass}
        aria-label="Client sidebar navigation"
        role="navigation"
      >
        {/* Sidebar Header - Fixed at top */}
        <div className="sidebar-header">

  <Link 
    to="/dashboard" 
    className="sidebar-logo" 
    tabIndex={0} 
    aria-label="Go to dashboard"
  >
    <img
      src={AU_logo}
      alt="AdvocateUs Logo"
      style={{
       height: '2rem', width: 'auto'
      }}
    />
    <h2 style={{
      fontFamily: "'Cormorant Garamond', serif",
      fontWeight: 700,
      fontSize: '1.8rem',
      color: 'var(--primary-dark)',
      margin: 0,
      letterSpacing: '-0.5px',
    }}>
      AdvocateUs
    </h2>
  </Link>
  <button 
    className="sidebar-toggle" 
    onClick={onToggle} 
    aria-label={isOpen ? 'Close sidebar' : 'Open sidebar'} 
    tabIndex={0}
  >
    <FaChevronLeft />
  </button>
</div>




        {/* User Profile Section - Fixed below header */}
        <div className="sidebar-user-profile">
          <div className="user-avatar">
            {currentUser?.profileImage ? (
              <img src={currentUser.profileImage} alt="Profile" />
            ) : (
              <div className="avatar-placeholder">{getInitials()}</div>
            )}
          </div>
          <div className="user-info">
            <h4>{getUserDisplayName()}</h4>
            <p>Client</p>
            <div className="user-status">
              <span className="status-dot online"></span>
              <span>Online</span>
            </div>
          </div>
        </div>


        {/* Quick Actions - Fixed below user profile */}
        <div className="sidebar-quick-actions">
          <button
            className="quick-action-btn primary"
            onClick={() => navigate('/book-appointment')}
            aria-label="Book appointment"
          >
            <FaCalendarAlt />
            <span>Book Appointment</span>
          </button>
        </div>

        {/* Navigation Menu - Scrollable middle section */}
        <div className="sidebar-nav-container">
          <nav className="sidebar-nav" aria-label="Sidebar main navigation">
            {navigationItems.map((section, sectionIndex) => {
              const sectionKey = section.title
                .toLowerCase()
                .replace(/\s+/g, '');
              return (
                <div key={sectionIndex} className="nav-section">
                  <div
                    className={`section-header ${isActiveSection(section.items.map((item) => item.path)) ? 'active' : ''}`}
                    onClick={() => toggleSection(sectionKey)}
                    tabIndex={0}
                    aria-expanded={!!expandedSections[sectionKey]}
                    aria-controls={`section-items-${sectionKey}`}
                    role="button"
                    onKeyDown={(e) =>
                      (e.key === 'Enter' || e.key === ' ') &&
                      toggleSection(sectionKey)
                    }
                  >
                    <span className="section-title">{section.title}</span>
                    {expandedSections[sectionKey] ? (
                      <FaChevronDown className="section-icon" />
                    ) : (
                      <FaChevronRight className="section-icon" />
                    )}
                  </div>
                  {expandedSections[sectionKey] && (
                    <ul
                      className="nav-items"
                      id={`section-items-${sectionKey}`}
                    >
                      {section.items.map((item, itemIndex) => (
                        <li key={itemIndex}>
                          <Link
                            to={item.path}
                            className={`nav-item ${isActive(item.path) ? 'active' : ''}`}
                            tabIndex={0}
                            aria-current={
                              isActive(item.path) ? 'page' : undefined
                            }
                          >
                            <span className="nav-icon">{item.icon}</span>
                            <span className="nav-label">{item.label}</span>
                            {item.badge && (
                              <span className="nav-badge">{item.badge}</span>
                            )}
                          </Link>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              );
            })}
          </nav>
        </div>

        {/* Sidebar Footer - Fixed at bottom */}
        <div className="sidebar-footer">
          <Link
            to="/settings"
            className="footer-item"
            tabIndex={0}
            aria-label="Settings"
          >
            <FaCog />
            <span>Settings</span>
          </Link>
          <Link
            to="/profile"
            className="footer-item"
            tabIndex={0}
            aria-label="Profile"
          >
            <FaUser />
            <span>Profile</span>
          </Link>
          {/* MODIFIED THIS LINE: Pointing to the correct Help & Support page */}
          <Link
            to="/help-support"
            className="footer-item"
            tabIndex={0}
            aria-label="Help"
          >
            <FaQuestionCircle />
            <span>Help</span>
          </Link>
          <Link to="/dashboard/feedback" className="footer-item" tabIndex={0} aria-label="Feedback">
            <FaComments />
            <span>Feedback</span>
          </Link>
          <button onClick={handleLogout} className="footer-item logout" tabIndex={0} aria-label="Logout">
            <FaSignOutAlt />
            <span>Logout</span>
          </button>
        </div>
      </nav>
    </>
  );
};

export default ClientSidebar;
