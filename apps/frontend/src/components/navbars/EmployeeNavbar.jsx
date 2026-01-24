import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import logo from '../../assets/images/logo.png';
import { useAuth } from '../../context/client/AuthContext';
import './Navbar.css';

const EmployeeNavbar = ({ onSidebarToggle, sidebarOpen }) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const location = useLocation();
  const { currentUser, logout } = useAuth();

  const isActive = (path) => location.pathname === path;

  const isDashboardPage = location.pathname.startsWith('/employee-dashboard');

  const navLinks = [
    { to: '/employee-dashboard', label: 'Dashboard' },
    { to: '/employee/my-firm', label: 'My Firm' },
    { to: '/attorney/clients', label: 'My Clients' },
    { to: '/attorney/cases', label: 'Cases' },
    { to: '/attorney/elibrary', label: 'E-Library' },
    { to: '/attorney/causelist', label: 'Cause List' },
  ];

  const handleLogout = () => {
    logout();
    setUserMenuOpen(false);
  };

  return (
    <nav
      className="navbar"
      style={{
        display: 'block',
        visibility: 'visible',
        opacity: 1,
        position: 'sticky',
        top: 0,
        zIndex: 9999,
        background: '#193569',
        color: 'white',
        borderBottom: '1px solid #e5e7eb',
        boxShadow: '0 2px 4px rgba(0, 0, 0, 0.1)',
        width: '100%',
        minHeight: '64px',
      }}
    >
      <div
        className="navbar-container"
        style={{
          margin: '0 auto',
          color: 'white',
          padding: '0 1.5rem',
          position: 'relative',
          Height: '64px',
        }}
      >
        <div
          className="navbar-content"
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            padding: '0rem 0',
            color: 'white',
            minHeight: '64px',
            gap: '2.5rem',
            paddingLeft: '3rem',
          }}
        >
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
                left: 10,
                zIndex: 10,
              }}
            >
              <svg
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                style={{ width: '20px', height: '20px' }}
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M4 6h16M4 12h16M4 18h16"
                />
              </svg>
            </button>
          )}

          {/* Logo */}
          <Link
            to="/attorney-dashboard"
            className="navbar-logo"
            style={{
              display: 'flex',
              alignItems: 'center',
              marginLeft: '-1rem',
              gap: '0.5rem',
              textDecoration: 'none',
              color: 'inherit',
              marginBottom: '0.5rem',
            }}
          >
            <img
              src={logo}
              alt="AdvocateUs Logo"
              style={{ height: '2rem', width: 'auto' }}
            />
            <span
              className="navbar-logo-text"
              style={{
                fontSize: '1.25rem',
                fontWeight: 700,
                color: '#ffffff',
                fontFamily: 'Cormorant Garamond, serif',
              }}
            >
              AdvocateUs
            </span>
          </Link>

          {/* Desktop Navigation */}
          <ul
            className="navbar-links"
            style={{
              display: 'flex',
              alignItems: 'center',
              color: 'white',
              gap: '2rem',
              listStyle: 'none',
              margin: 0,
              padding: 0,
            }}
          >
            {navLinks.map((link) => (
              <li key={link.to}>
                <Link
                  to={link.to}
                  className={`navbar-link ${isActive(link.to) ? 'active' : ''}`}
                  style={{
                    color: isActive(link.to) ? '#FFF9AF' : '#ffffff',
                    textDecoration: 'none',
                    fontWeight: isActive(link.to) ? 600 : 500,
                    fontSize: '0.875rem',
                    padding: '0.5rem 0',
                  }}
                >
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>

          {/* User Menu */}
          <div
            className="navbar-user"
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '1rem',
            }}
          >
            <div className="navbar-user-menu" style={{ position: 'relative' }}>
              <button
                onClick={() => setUserMenuOpen(!userMenuOpen)}
                className="navbar-user-button"
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.5rem',
                  background: 'none',
                  border: 'none',
                  cursor: 'pointer',
                  padding: '0.5rem',
                  borderRadius: '0.375rem',
                  transition: 'background-color 0.2s ease',
                }}
              >
                <div
                  className={`navbar-user-avatar employee`}
                  style={{
                    width: '2rem',
                    height: '2rem',
                    borderRadius: '50%',
                    backgroundColor: '#059669',
                    color: 'white',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontWeight: 600,
                    fontSize: '0.875rem',
                  }}
                >
                  {currentUser?.fullName?.charAt(0) ||
                    currentUser?.firstName?.charAt(0) ||
                    currentUser?.name?.charAt(0) ||
                    'E'}
                </div>
                <span
                  className="navbar-user-name"
                  style={{
                    color: '#ffffff',
                    fontWeight: 500,
                    fontSize: '0.875rem',
                  }}
                >
                  {currentUser?.name ||
                    currentUser?.fullName ||
                    currentUser?.firstName ||
                    currentUser?.email ||
                    'Employee'}
                </span>
                <svg
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                  style={{ width: '1rem', height: '1rem' }}
                >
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
                    to="/attorney/profile"
                    className="navbar-dropdown-item"
                    onClick={() => setUserMenuOpen(false)}
                  >
                    Profile
                  </Link>
                  <Link
                    to="/attorney/settings"
                    className="navbar-dropdown-item"
                    onClick={() => setUserMenuOpen(false)}
                  >
                    Settings
                  </Link>
                  <Link
                    to="/attorney/availability"
                    className="navbar-dropdown-item"
                    onClick={() => setUserMenuOpen(false)}
                  >
                    Availability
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
            style={{
              display: 'none',
              background: 'none',
              border: 'none',
              cursor: 'pointer',
              padding: '0.5rem',
            }}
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
          <div
            className="navbar-mobile-menu"
            style={{
              position: 'absolute',
              top: '100%',
              left: 0,
              right: 0,
              backgroundColor: 'white',
              borderTop: '1px solid #e5e7eb',
              boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1)',
              zIndex: 50,
            }}
          >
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
                      color: isActive(link.to) ? '#2563eb' : '#374151',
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
                to="/attorney/profile"
                className="navbar-mobile-auth-link"
                onClick={() => setMobileMenuOpen(false)}
                style={{
                  display: 'block',
                  padding: '0.5rem 0',
                  color: '#ffffff',
                  textDecoration: 'none',
                  fontWeight: 500,
                  fontSize: '1rem',
                }}
              >
                Profile
              </Link>
              <Link
                to="/attorney/settings"
                className="navbar-mobile-auth-link"
                onClick={() => setMobileMenuOpen(false)}
                style={{
                  display: 'block',
                  padding: '0.5rem 0',
                  color: '#ffffff',
                  textDecoration: 'none',
                  fontWeight: 500,
                  fontSize: '1rem',
                }}
              >
                Settings
              </Link>
              <Link
                to="/attorney/availability"
                className="navbar-mobile-auth-link"
                onClick={() => setMobileMenuOpen(false)}
                style={{
                  display: 'block',
                  padding: '0.5rem 0',
                  color: '#ffffff',
                  textDecoration: 'none',
                  fontWeight: 500,
                  fontSize: '1rem',
                }}
              >
                Availability
              </Link>
              <button
                onClick={handleLogout}
                className="navbar-mobile-auth-link"
                style={{
                  display: 'block',
                  width: '100%',
                  padding: '0.5rem 0',
                  color: '#ffffff',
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

export default EmployeeNavbar;
