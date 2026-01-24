import React, { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { FaGavel, FaUserCircle } from 'react-icons/fa';
import { FiSettings, FiLogOut } from 'react-icons/fi';
import { MdNotifications } from 'react-icons/md';
import AU_Logo from '../../../../assets/client assets/images/AU-Logo.png';
import { useAuth } from '../../../../context/client/AuthContext';
import '../../../../components/client/layout/Navbar/navbar.css';

const Navbar = () => {
  const [scrolled, setScrolled] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [notificationCount, setNotificationCount] = useState(3);
  const location = useLocation();
  const { isAuthenticated, currentUser, logout } = useAuth();

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 50);
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (userMenuOpen && !event.target.closest('.user-menu-container')) {
        setUserMenuOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [userMenuOpen]);

  return (
    <nav className={`navbar ${scrolled ? 'scrolled' : ''}`}>
      <div className="navbar-brand">
        <Link to="/">
          <img
            src={AU_Logo}
            alt="AdvocateUs Logo"
            style={{
              width: '40px',
              height: '40px',
              marginRight: '0.5rem',
              verticalAlign: 'middle',
            }}
          />
          <h2>AdvocateUs</h2>
        </Link>
      </div>

      <ul className="nav-links">
        <li>
          <Link
            to="/home"
            className={location.pathname === '/home' ? 'active' : ''}
          >
            Home
          </Link>
        </li>
        <li>
          <Link
            to="/services"
            className={location.pathname === '/services' ? 'active' : ''}
          >
            Services
          </Link>
        </li>
        <li>
          <Link
            to="/find-lawyers"
            className={location.pathname === '/find-lawyers' ? 'active' : ''}
          >
            Find Lawyers
          </Link>
        </li>
      </ul>

      <div className="auth-buttons">
        {isAuthenticated ? (
          <>
            <Link to="/dashboard" className="btn btn-primary">
              Dashboard
            </Link>

            {/* NOTIFICATION BELL - Using inline styles to bypass CSS conflicts */}
            <div
              style={{
                position: 'relative',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer',
                padding: '8px',
                borderRadius: '6px',
                transition: 'background-color 0.2s',
                marginLeft: '10px',
                marginRight: '10px',
                minWidth: '40px',
                minHeight: '40px',
              }}
              onMouseEnter={(e) => {
                e.target.style.backgroundColor = 'rgba(59, 130, 246, 0.1)';
              }}
              onMouseLeave={(e) => {
                e.target.style.backgroundColor = 'transparent';
              }}
              title="Notifications"
            >
              <MdNotifications
                style={{
                  fontSize: '24px',
                  color: '#6b7280',
                  display: 'block',
                }}
              />
              {notificationCount > 0 && (
                <span
                  style={{
                    position: 'absolute',
                    top: '2px',
                    right: '2px',
                    backgroundColor: '#ef4444',
                    color: 'white',
                    borderRadius: '50%',
                    fontSize: '11px',
                    fontWeight: '600',
                    minWidth: '18px',
                    height: '18px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    border: '2px solid white',
                    boxShadow: '0 2px 4px rgba(0, 0, 0, 0.15)',
                  }}
                >
                  {notificationCount}
                </span>
              )}
            </div>

            {/* USER PROFILE DROPDOWN */}
            <div className="user-menu-container">
              <button
                className="user-menu-button"
                onClick={() => setUserMenuOpen(!userMenuOpen)}
                aria-expanded={userMenuOpen}
                aria-label="User menu"
              >
                <FaUserCircle size={22} />
                <span style={{ marginLeft: '8px' }}>
                  {currentUser?.name || 'Client One'}
                </span>
              </button>

              {userMenuOpen && (
                <div className="user-dropdown-menu">
                  <div className="user-info-section">
                    <div className="user-avatar-small">
                      <FaUserCircle size={30} />
                    </div>
                    <div className="user-details">
                      <h4>{currentUser?.name || 'User'}</h4>
                      <p>{currentUser?.email || 'N/A'}</p>
                    </div>
                  </div>

                  <Link
                    to="/profile"
                    onClick={() => setUserMenuOpen(false)}
                    className="dropdown-item"
                  >
                    <FaUserCircle size={18} />
                    <span>My Profile</span>
                  </Link>
                  <Link
                    to="/dashboard/settings"
                    onClick={() => setUserMenuOpen(false)}
                    className="dropdown-item"
                  >
                    <FiSettings size={18} />
                    <span>Account Settings</span>
                  </Link>
                  <button
                    onClick={() => {
                      setUserMenuOpen(false);
                      logout();
                    }}
                    className="dropdown-item logout-btn"
                  >
                    <FiLogOut size={18} />
                    <span>Logout</span>
                  </button>
                </div>
              )}
            </div>
          </>
        ) : (
          <>
            <Link to="/login" className="btn btn-primary btn-large">
              Login
            </Link>
            <Link to="/signup" className="btn btn-primary btn-large">
              Sign Up
            </Link>
          </>
        )}
      </div>
    </nav>
  );
};

export default Navbar;
