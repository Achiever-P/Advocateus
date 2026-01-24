import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import logo from '../../assets/images/logo.png';
import { useAuth } from '../../context/client/AuthContext';
import './Navbar.css';

const AdminNavbar = ({ onSidebarToggle, sidebarOpen }) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const location = useLocation();
  const { currentUser, logout } = useAuth();

  const isDashboardPage = location.pathname.startsWith('/admin-dashboard');

  const isActive = (path) => location.pathname === path;

  const navLinks = [
    { to: '/admin-dashboard', label: 'Dashboard' },
    { to: '/admin/clients', label: 'Client Management' },
    // { to: '/admin/invite-employee', label: 'Invite Employee' },
    { to: '/admin/elibrary', label: 'E-Library' },
    { to: '/admin/reports', label: 'Reports' },
    { to: '/admin/lmd', label: 'Lawyer Management Dashboard' },
  ];

  const handleLogout = () => {
    logout();
    setUserMenuOpen(false);
  };

  // Ensure navbar is always visible with proper styling
  return (

    <nav className="navbar" style={{ 
      display: 'block', 
      visibility: 'visible', 
      opacity: 1,
      position: 'sticky',
      top: 0,
      zIndex: 9999,
      background: '#193569',
      borderBottom: '1px solid #e5e7eb',
      boxShadow: '0 2px 4px rgba(0, 0, 0, 0.1)',
      width: '100%',
      minHeight: '40px'
    }}>
      <div className="navbar-container" style={{ 
        width: '100%', // Full width
        padding: '0', // No horizontal padding
        position: 'relative'
      }}>
        <div className="navbar-content" style={{
          display: 'flex',
          alignItems: 'center',
          minHeight: '64px',
          width: '100%',
          paddingLeft: '0', // Remove left padding
          paddingRight: '0', // Remove right padding
          gap: 0
        }}>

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
                left: 0,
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

          <Link to="/admin-dashboard" className="navbar-logo" style={{
            display: 'flex',
            alignItems: 'center',
            gap: '0.5rem',
            textDecoration: 'none',
            color: 'inherit',
            marginRight: '2.5rem',
            marginLeft: '3rem',
          }}>
            <img src={logo} alt="AdvocateUs Logo" style={{ height: '2rem', width: 'auto' }} />
            <span className="navbar-logo-text" style={{
              fontSize: '1.25rem',
              fontWeight: 700,
              color: '#ffffff',
              fontFamily: 'Cormorant Garamond, serif'
            }}>AdvocateUs</span>

          </Link>

          {/* CENTER: Nav Links */}
          <ul className="navbar-links" style={{
            display: 'flex',
            alignItems: 'center',
            gap: '2rem',
            margin: 0,
            padding: 0,
            listStyle: 'none',
            flex: 1,
            justifyContent: 'center'
          }}>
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

          {/* RIGHT: User Menu */}
          <div className="navbar-user" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flex: 0 }}>
            <div className="navbar-user-menu">
              <button
                onClick={() => setUserMenuOpen(!userMenuOpen)}
                className="navbar-user-button"
              >
                <div className={`navbar-user-avatar admin`}>
                  {currentUser?.fullName?.charAt(0) ||
                    currentUser?.firstName?.charAt(0) ||
                    currentUser?.name?.charAt(0) ||
                    'A'}
                </div>
                <span className="navbar-user-name">
                  {currentUser?.name ||
                    currentUser?.fullName ||
                    currentUser?.firstName ||
                    currentUser?.email ||
                    'Admin'}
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
                <div className="navbar-user-dropdown">
                  <Link
                    to="/admin/profile"
                    className="navbar-dropdown-item"
                    onClick={() => setUserMenuOpen(false)}
                  >
                    Profile
                  </Link>
                  <Link
                    to="/admin/settings"
                    className="navbar-dropdown-item"
                    onClick={() => setUserMenuOpen(false)}
                  >
                    Settings
                  </Link>
                  <Link
                    to="/admin/firm-settings"
                    className="navbar-dropdown-item"
                    onClick={() => setUserMenuOpen(false)}
                  >
                    Firm Settings
                  </Link>
                  <Link
                    to="/admin/invoice-billing"
                    className="navbar-dropdown-item"
                    onClick={() => setUserMenuOpen(false)}
                  >
                    Billing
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
            <ul className="navbar-mobile-links">
              {navLinks.map((link) => (
                <li key={link.to}>
                  <Link
                    to={link.to}
                    className={`navbar-mobile-link ${isActive(link.to) ? 'active' : ''}`}
                    onClick={() => setMobileMenuOpen(false)}
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
            <div className="navbar-mobile-auth">
              <Link
                to="/admin/profile"
                className="navbar-mobile-auth-link"
                onClick={() => setMobileMenuOpen(false)}
              >
                Profile
              </Link>
              <Link
                to="/admin/settings"
                className="navbar-mobile-auth-link"
                onClick={() => setMobileMenuOpen(false)}
              >
                Settings
              </Link>
              <Link
                to="/admin/firm-settings"
                className="navbar-mobile-auth-link"
                onClick={() => setMobileMenuOpen(false)}
              >
                Firm Settings
              </Link>
              <Link
                to="/admin/invoice-billing"
                className="navbar-mobile-auth-link"
                onClick={() => setMobileMenuOpen(false)}
              >
                Billing
              </Link>
              <button
                onClick={handleLogout}
                className="navbar-mobile-auth-link"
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

export default AdminNavbar;
