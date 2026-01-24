import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import logo from '../../assets/images/logo.png';
import { useAuth } from '../../context/client/AuthContext';
import './Navbar.css';

const ClientNavbar = ({ onSidebarToggle, sidebarOpen }) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const location = useLocation();
  const { currentUser, logout } = useAuth();

  const isActive = (path) => location.pathname === path;

  const isDashboardPage = location.pathname.startsWith('/dashboard');

  const navLinks = [
    { to: '/dashboard', label: 'Dashboard' },
    { to: '/dashboard/cases', label: 'My Cases' },
    { to: '/dashboard/appointments', label: 'Appointments' },
    { to: '/dashboard/messages', label: 'Messages' },
    { to: '/dashboard/documents', label: 'Documents' },
    { to: '/find-lawyers', label: 'Find Lawyers' },
  ];

  const handleLogout = () => {
    logout();
    setUserMenuOpen(false);
  };

  // Ensure navbar is always visible with proper styling
  return (
    <nav className="navbar">
      <div className="navbar-container">
        <div className="navbar-content">
          {/* Sidebar Toggle Button - Only show on dashboard pages */}
          {isDashboardPage && (
            <button
               onClick={onSidebarToggle}
              className="navbar-sidebar-toggle"
              aria-label={sidebarOpen ? 'Close sidebar' : 'Open sidebar'}
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                background: '#ffffff',
                border: '1px solid #e5e7eb',
                color: '#6b7280',
                cursor: 'pointer',
                padding: '0.5rem',
                borderRadius: '8px',
                marginRight: '1rem',
                minWidth: '40px',
                minHeight: '40px',
                position: 'absolute',
                marginTop: '8px',
                left: 10,
                zIndex: 10
              }}
            >
              {sidebarOpen ? (
                <svg
                  width="20"
                  height="20"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                >
                  <path d="M18 6L6 18M6 6l12 12" />
                </svg>
              ) : (
                <svg
                  width="20"
                  height="20"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                >
                  <path d="M3 6h18M3 12h18M3 18h18" />
                </svg>
              )}
            </button>
          )}

          {/* Logo */}
          <Link to="/dashboard" className="navbar-logo">
            <img
              src={logo}
              alt="AdvocateUs Logo"
            />
            <span
              className="navbar-logo-text"
              style={{ letterSpacing: '-0.5px' }}
            >
              AdvocateUs
            </span>
          </Link>

          {/* Desktop Navigation */}
          <ul className="navbar-links">
            {navLinks.map((link) => (
              <li key={link.to}>
                <Link
                  to={link.to}
                  className={`navbar-link ${isActive(link.to) ? 'active' : ''}`}
                >
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>

          {/* User Menu */}
          <div className="navbar-user">
            <div className="navbar-user-menu" style={{ position: 'relative' }}>
              <button
                onClick={() => setUserMenuOpen(!userMenuOpen)}
                className="navbar-user-button"
              >

                <div className={`navbar-user-avatar client`} style={{
                   width: '2rem',
                  height: '2rem',
                  borderRadius: '50%',
                  backgroundColor: '#059669',
                  color: 'white',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontWeight: 600,
                  fontSize: '0.875rem'
                }}>
                  {currentUser?.fullName?.charAt(0) || currentUser?.firstName?.charAt(0) || currentUser?.name?.charAt(0) || 'C'}

                </div>
                <span className="navbar-user-name">
                  {currentUser?.name ||
                    currentUser?.fullName ||
                    currentUser?.firstName ||
                    currentUser?.email ||
                    'Client'}
                </span>
                <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M19 9l-7 7-7-7"
                  />
                </svg>
              </button>

              {userMenuOpen && (
                <div
                  className="navbar-user-dropdown"
                  style={{
                    position: 'absolute',
                    top: '100%',
                    right: 0,
                    marginTop: '0.5rem',
                    backgroundColor: 'white',
                    border: '1px solid #e5e7eb',
                    borderRadius: '0.375rem',
                    boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1)',
                    zIndex: 50,
                    minWidth: '12rem',
                  }}
                >
                  <Link
                    to="/profile"
                    className="navbar-dropdown-item"
                    onClick={() => setUserMenuOpen(false)}

                  >
                    Profile
                  </Link>
                  <Link
                    to="/dashboard/settings"
                    className="navbar-dropdown-item"
                    onClick={() => setUserMenuOpen(false)}

                  >
                    Settings
                  </Link>
                  <Link
                    to="/dashboard/billing"
                    className="navbar-dropdown-item"
                    onClick={() => setUserMenuOpen(false)}
                 
                  >
                    Billing
                  </Link>
                   <Link
                    to="/dashboard/feedback"
                    className="navbar-dropdown-item"
                    onClick={() => setUserMenuOpen(false)}
                  >
                    Feedback
                  </Link>
                  <button
                    onClick={handleLogout}
                    className="navbar-dropdown-item"

                  >
                    Logout
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Mobile Menu Button */}
          <button
            className="navbar-mobile-button"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            aria-label="Toggle navigation menu"
          >
            <svg
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              style={{ width: '1.5rem', height: '1.5rem' }}
            >
              {mobileMenuOpen ? (
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M6 18L18 6M6 6l12 12"
                />
              ) : (
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M4 6h16M4 12h16M4 18h16"
                />
              )}
            </svg>
          </button>
        </div>

        {/* Mobile Menu */}
        {mobileMenuOpen && (
          <div className="navbar-mobile-menu">
            <ul
              className="navbar-mobile-links"
              style={{
                listStyle: 'none',
                margin: 0,
                padding: '1rem',
              }}
            >
              {navLinks.map((link) => (
                <li key={link.to}>
                  <Link
                    to={link.to}
                    className={`navbar-mobile-link ${isActive(link.to) ? 'active' : ''}`}
                    onClick={() => setMobileMenuOpen(false)}
                    style={{
                      display: 'block',
                      padding: '0.5rem 0',
                      color: isActive(link.to) ? '#FFF9AF' : '#FFFFFF',
                      textDecoration: 'none',
                      fontWeight: isActive(link.to) ? 600 : 500,
                      fontSize: '1rem',
                    }}
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
            <div
              className="navbar-mobile-auth"
              style={{
                borderTop: '1px solid #e5e7eb',
                padding: '1rem',
              }}
            >
              <Link
                to="/profile"
                className="navbar-mobile-auth-link"
                onClick={() => setMobileMenuOpen(false)}
                style={{
                  display: 'block',
                  padding: '0.5rem 0',
                  color: '#FFFFFF',
                  textDecoration: 'none',
                  fontWeight: 500,
                  fontSize: '1rem',
                }}
              >
                Profile
              </Link>
              <Link
                to="/dashboard/settings"
                className="navbar-mobile-auth-link"
                onClick={() => setMobileMenuOpen(false)}
                style={{
                  display: 'block',
                  padding: '0.5rem 0',
                  color: '#FFFFFF',
                  textDecoration: 'none',
                  fontWeight: 500,
                  fontSize: '1rem',
                }}
              >
                Settings
              </Link>
              <Link
                to="/dashboard/billing"
                className="navbar-mobile-auth-link"
                onClick={() => setMobileMenuOpen(false)}
                style={{
                  display: 'block',
                  padding: '0.5rem 0',
                  color: '#FFFFFF',
                  textDecoration: 'none',
                  fontWeight: 500,
                  fontSize: '1rem',
                }}
              >
                Billing
              </Link>
               <Link
                to="/dashboard/feedback"
                className="navbar-dropdown-item"
                onClick={() => setUserMenuOpen(false)}
                style={{
                  display: 'block',
                  padding: '0.5rem 1rem',
                  color: '#FFFFFF',
                  textDecoration: 'none',
                  fontSize: '0.875rem'
                }}
              >
                Feedback
              </Link>
              <button
                onClick={handleLogout}
                className="navbar-mobile-auth-link"
                style={{
                  display: 'block',
                  width: '100%',
                  padding: '0.5rem 0',
                  color: '#FFFFFF',
                  textDecoration: 'none',
                  fontWeight: 500,
                  fontSize: '1rem',
                  background: 'none',
                  border: 'none',
                  cursor: 'pointer',
                  textAlign: 'left',
                }}
              >
                Logout
              </button>
            </div>
          </div>
        )}
      </div>
    </nav>
  );
};

export default ClientNavbar;
