import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import logo from '../../assets/images/logo.png';
import { useAuth } from '../../context/client/AuthContext';
import './Navbar.css';

const PublicNavbar = () => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const location = useLocation();
  const { currentUser } = useAuth();

  const isActive = (path) => location.pathname === path;

  const navLinks = [
    { to: '/home', label: 'Home' },
    { to: '/services', label: 'Services' },
    { to: '/find-lawyers', label: 'Find Lawyers' },
  ];

  // Determine dashboard link based on role
  let dashboardLink = '/home';
  if (currentUser) {
    if (currentUser.role === 'lawyer' || currentUser.role === 'attorney') {
      dashboardLink = '/attorney-dashboard';
    } else if (currentUser.role === 'client') {
      dashboardLink = '/dashboard';
    } else if (currentUser.role === 'admin') {
      dashboardLink = '/admin-dashboard';
    }
  }

  return (
    <nav className="public-navbar">
      <div className="public-navbar-container">
        <div className="public-navbar-content">
          {/* Logo */}
          <Link to="/home" className="public-navbar-logo">
            <img src={logo} alt="AdvocateUs Logo" />
            <span
              className="public-navbar-logo-text"
              style={{
                fontFamily: "'Cormorant Garamond', serif",
                fontWeight: 700,
                fontSize: '1.8rem',
                color: 'var(--primary-dark)',
                margin: 0,
                letterSpacing: '-0.5px',
              }}
            >
              AdvocateUs
            </span>
          </Link>

          {/* Desktop Navigation */}
          <ul className="public-navbar-links">
            {navLinks.map((link) => (
              <li key={link.to}>
                <Link
                  to={link.to}
                  className={`public-navbar-link ${isActive(link.to) ? 'active' : ''}`}
                >
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>

          {/* Auth Buttons or User Menu */}
          <div className="public-navbar-auth">
            {!currentUser ? (
              <>
                <Link
                  to="/login"
                  className="public-navbar-btn public-navbar-btn-login"
                >
                  Login
                </Link>
                <Link
                  to="/signup"
                  className="public-navbar-btn public-navbar-btn-signup"
                >
                  Sign Up
                </Link>
              </>
            ) : (
              <Link
                to={dashboardLink}
                className="public-navbar-btn public-navbar-btn-dashboard"
              >
                Dashboard
              </Link>
            )}
          </div>

          {/* Mobile Menu Button */}
          <button
            className="public-navbar-mobile-button"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            aria-label="Toggle navigation menu"
          >
            <svg fill="none" viewBox="0 0 24 24" stroke="currentColor">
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
          <div className="public-navbar-mobile-menu">
            <ul className="public-navbar-mobile-links">
              {navLinks.map((link) => (
                <li key={link.to}>
                  <Link
                    to={link.to}
                    className={`public-navbar-mobile-link ${isActive(link.to) ? 'active' : ''}`}
                    onClick={() => setMobileMenuOpen(false)}
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
            <div className="public-navbar-mobile-auth">
              {!currentUser ? (
                <>
                  <Link
                    to="/login"
                    className="public-navbar-btn public-navbar-btn-login"
                    onClick={() => setMobileMenuOpen(false)}
                  >
                    Login
                  </Link>
                  <Link
                    to="/signup"
                    className="public-navbar-btn public-navbar-btn-signup"
                    onClick={() => setMobileMenuOpen(false)}
                  >
                    Sign Up
                  </Link>
                </>
              ) : (
                <Link
                  to={dashboardLink}
                  className="public-navbar-btn public-navbar-btn-dashboard"
                  onClick={() => setMobileMenuOpen(false)}
                >
                  Dashboard
                </Link>
              )}
            </div>
          </div>
        )}
      </div>
    </nav>
  );
};

export default PublicNavbar;
