import React, { useCallback, useEffect, useState } from 'react';
import {
  FaBook,
  FaCalendarAlt,
  FaChevronDown,
  FaChevronRight,
  FaClock,
  FaCog,
  FaComments,
  FaCreditCard,
  FaFileAlt,
  FaGavel,
  FaHome,
  FaPlus,
  FaQuestionCircle,
  FaSignOutAlt,
  FaUser,
  FaUsers,
} from 'react-icons/fa';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import logo from '../../assets/client assets/images/AU-Logo.png';
import { useAuth } from '../../context/client/AuthContext';
import { FaChevronLeft } from "react-icons/fa";
import './AttorneySidebar.css';

const isMobile = () => window.innerWidth <= 768;

const AttorneySidebar = ({ isOpen, onToggle }) => {
  const location = useLocation();
  const navigate = useNavigate();
  const { currentUser, logout } = useAuth();
  const [expandedSections, setExpandedSections] = useState({
    main: false,
    casemanagement: false,
    clientmanagement: false,
    calendarscheduling: false,
    legaltools: false,
    billingfinance: false,
    communication: false,
  });
  const [mobile, setMobile] = useState(isMobile());

  // Responsive: update on resize
  useEffect(() => {
    const handleResize = () => setMobile(isMobile());
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // Close sidebar on Esc (mobile)
  useEffect(() => {
    if (!mobile || !isOpen) return;
    const handleKey = (e) => {
      if (e.key === 'Escape') onToggle();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [mobile, isOpen, onToggle]);

  // Close on backdrop click (mobile)
  const handleBackdrop = useCallback(
    (e) => {
      if (e.target.classList.contains('sidebar-backdrop')) onToggle();
    },
    [onToggle]
  );

  const toggleSection = (section) => {
    setExpandedSections((prev) => {
      const isOpen = !!prev[section];
      const next = Object.keys(prev).reduce((acc, key) => {
        acc[key] = false;
        return acc;
      }, {});
      next[section] = !isOpen;
      return next;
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
          path: '/attorney-dashboard',
          badge: null,
        },
      ],
    },
    {
      title: 'Case Management',
      items: [
        { label: 'My Cases', icon: <FaFileAlt />, path: '/attorney/cases' },
        {
          label: 'New Case',
          icon: <FaPlus />,
          path: '/attorney/new-case-component',
        },
      ],
    },
    {
      title: 'Client Management',
      items: [
        { label: 'My Clients', icon: <FaUsers />, path: '/attorney/clients' },
      ],
    },
    {
      title: 'Calendar & Scheduling',
      items: [
        { label: 'Calendar', icon: <FaCalendarAlt />, path: '/calendar' },
        {
          label: 'Schedule Meeting',
          icon: <FaCalendarAlt />,
          path: '/schedule-meeting',
        },
        {
          label: 'Appointments',
          icon: <FaClock />,
          path: '/attorney/appointments',
        },
      ],
    },
    {
      title: 'Legal Tools',
      items: [
        { label: 'E-Library', icon: <FaBook />, path: '/attorney/elibrary' },
        { label: 'Cause List', icon: <FaGavel />, path: '/attorney/causelist' },
      ],
    },
    {
      title: 'Billing & Finance',
      items: [
        {
          label: 'Invoice Billing',
          icon: <FaCreditCard />,
          path: '/attorney/billing',
        },
      ],
    },
    {
      title: 'Communication',
      items: [
        { label: 'Messages', icon: <FaComments />, path: '/attorney/rcs' },
      ],
    },
  ];

  // Avatar fallback: initials
  const getInitials = () => {
    if (currentUser?.firstName && currentUser?.lastName)
      return `${currentUser.firstName[0]}${currentUser.lastName[0]}`.toUpperCase();
    if (currentUser?.fullName)
      return currentUser.fullName
        .split(' ')
        .map((n) => n[0])
        .join('')
        .slice(0, 2)
        .toUpperCase();
    return 'A';
  };

  // Sidebar classes
  const sidebarClass = [
    'attorney-sidebar',
    mobile ? 'mobile-overlay' : '',
    isOpen ? 'open' : 'closed',
  ].join(' ');

  return (
    <>

      {mobile && isOpen && <div className="sidebar-backdrop" onClick={handleBackdrop} aria-label="Close sidebar" tabIndex={-1} />}
      <nav className={sidebarClass} aria-label="Attorney sidebar navigation" role="navigation">
      <div className="sidebar-header">
  <Link to="/attorney-dashboard" className="sidebar-logo">     
  <img        
    src={logo}        
    alt="AdvocateUs Logo"        
    style={{ height: '2rem', width: 'auto' }}      
  />     
  <h2 style={{
    fontFamily: "'Cormorant Garamond', serif",
    fontWeight: 700,
    fontSize: '1.8rem',
    color: '#193569',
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



        {/* User Profile Section */}
        <div className="sidebar-user-profile">
          <div className="user-avatar">
            {currentUser?.profileImage ? (
              <img src={currentUser.profileImage} alt="Profile" />
            ) : (
              <div className="avatar-placeholder">{getInitials()}</div>
            )}
          </div>
          <div className="user-info">
            <h4>
              {currentUser?.firstName} {currentUser?.lastName}
            </h4>
            <p>{currentUser?.role === 'employee' ? 'Employee' : 'Attorney'}</p>
            <div className="user-status">
              <span className="status-dot online"></span>
              <span>Online</span>
            </div>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="sidebar-quick-actions">
          <button
            className="quick-action-btn primary"
            onClick={() => navigate('/attorney/new-case-component')}
            aria-label="Create new case"
          >
            <FaPlus />
            <span>New Case</span>
          </button>
        </div>

        {/* Navigation Menu */}
        <nav className="sidebar-nav" aria-label="Sidebar main navigation">
          {navigationItems.map((section, sectionIndex) => {
            const sectionKey = section.title.toLowerCase().replace(/\s+/g, '');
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
                  <ul className="nav-items" id={`section-items-${sectionKey}`}>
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

        {/* Sidebar Footer */}
        <div className="sidebar-footer">
          <Link
            to="/attorney/settings"
            className="footer-item"
            tabIndex={0}
            aria-label="Settings"
          >
            <FaCog />
            <span>Settings</span>
          </Link>
          <Link
            to="/attorney/profile"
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

          <Link to="/Feedback" className="footer-item" tabIndex={0} aria-label="Feedback">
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

export default AttorneySidebar;
