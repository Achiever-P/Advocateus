import React, { useState, useEffect, useCallback } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  FaHome,
  FaUsers,
  FaFileAlt,
  FaCalendarAlt,
  FaBook,
  FaGavel,
  FaCog,
  FaUser,
  FaClock,
  FaComments,
  FaChevronDown,
  FaChevronRight,
  FaSignOutAlt,
  FaQuestionCircle,
  FaPlus,
  FaCreditCard,
  FaChartBar,
  FaUserPlus,
  FaBuilding,
  FaClipboardList,
  FaShieldAlt,
  FaCogs,
} from 'react-icons/fa';
import { useAuth } from '../../context/client/AuthContext';
import logo from '../../assets/client assets/images/AU-Logo.png';
import './AdminSidebar.css';
import { FaChevronLeft } from "react-icons/fa";

const isMobile = () => window.innerWidth <= 768;

const AdminSidebar = ({ isOpen, onToggle }) => {
  const location = useLocation();
  const navigate = useNavigate();
  const { currentUser, logout } = useAuth();
  const [expandedSections, setExpandedSections] = useState({
    main: false,
    usermanagement: false,
    casemanagement: false,
    legaloperations: false,
    billingfinance: false,
    reportsanalytics: false,
    systemadministration: false,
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
          path: '/admin-dashboard',
          badge: null,
        },
      ],
    },
    {
      title: 'User Management',
      items: [
        {
          label: 'Client Management',
          icon: <FaUsers />,
          path: '/admin/clients',
        },
        {
          label: 'Invite Employee',
          icon: <FaUserPlus />,
          path: '/admin/invite-employee',
        },
        { label: 'Lawyer Management', icon: <FaGavel />, path: '/admin/lmd' },
      ],
    },
    {
      title: 'Case Management',
      items: [
        { label: 'All Cases', icon: <FaFileAlt />, path: '/admin/cases' },
        { label: 'New Case', icon: <FaPlus />, path: '/new-case-component' },
      ],
    },
    {
      title: 'Legal Operations',
      items: [
        { label: 'E-Library', icon: <FaBook />, path: '/admin/elibrary' },
      ],
    },
    {
      title: 'Billing & Finance',
      items: [
        {
          label: 'Invoice Billing',
          icon: <FaCreditCard />,
          path: '/admin/invoice-billing',
        },
        {
          label: 'Payment Management',
          icon: <FaCreditCard />,
          path: '/admin/payments',
        },
      ],
    },
    {
      title: 'Reports',
      items: [
        { label: 'Reports', icon: <FaChartBar />, path: '/admin/reports' },
      ],
    },
    /*{
    title: 'System Administration',
      items: [
        { label: 'Firm Settings', icon: <FaBuilding />, path: '/admin/firm-settings' },
        { label: 'System Settings', icon: <FaCogs />, path: '/admin/settings' }
      ]
    }*/
  ];

  // Avatar fallback: initials
  const getInitials = () => {
    // Special case for the test user
    if (
      currentUser?.firstName === 'Lawyer' &&
      currentUser?.lastName === 'Test-one'
    ) {
      return 'LT';
    }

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
    'admin-sidebar',
    mobile ? 'mobile-overlay' : '',
    isOpen ? 'open' : 'closed',
  ].join(' ');

  return (
    <>
      {mobile && isOpen && (
        <div
          className="sidebar-backdrop"
          onClick={handleBackdrop}
          aria-label="Close sidebar"
          tabIndex={-1}
        />
      )}
      <nav
        className={sidebarClass}
        aria-label="Admin sidebar navigation"
        role="navigation"
      >
        {/* Sidebar Header */}
        <div className="sidebar-header">
          <Link
            to="/admin-dashboard"
            className="sidebar-logo"
            tabIndex={0}
            aria-label="Go to dashboard"
          >
            <img src={logo} alt="AdvocateUs Logo" />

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
              {currentUser?.firstName === 'Lawyer' &&
              currentUser?.lastName === 'Test-one'
                ? 'Lawfirm Test-one'
                : `${currentUser?.firstName || ''} ${currentUser?.lastName || ''}`.trim()}
            </h4>
            <p>Administrator</p>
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
            onClick={() => navigate('/new-case-component')}
            aria-label="Create new case"
          >
            <FaPlus />
            <span>New Case</span>
          </button>
          <button
            className="quick-action-btn secondary"
            onClick={() => navigate('/admin/invite-employee')}
            aria-label="Invite employee"
          >
            <FaUserPlus />
            <span>Invite Employee</span>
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
            to="/admin/settings"
            className="footer-item"
            tabIndex={0}
            aria-label="Settings"
          >
            <FaCog />
            <span>Settings</span>
          </Link>
          <Link
            to="/admin/profile"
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

export default AdminSidebar;
