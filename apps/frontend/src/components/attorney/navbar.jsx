import axios from 'axios';
import React, { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/client/AuthContext.jsx';
import logo from '../assets/images/logo.png';

export default function Navbar() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const location = useLocation();
  const { currentUser } = useAuth();
  const [firmName, setFirmName] = useState('');

  useEffect(() => {
    setMobileMenuOpen(false);
  }, [location]);

  useEffect(() => {
    async function fetchFirm() {
      if (
        currentUser &&
        currentUser.role === 'employee' &&
        currentUser.firmId
      ) {
        try {
          const res = await axios.get(`/api/v1/lawfirms/${currentUser.firmId}`);
          setFirmName(res.data?.name || '');
        } catch (err) {
          setFirmName('');
        }
      }
    }
    fetchFirm();
  }, [currentUser]);

  const isActive = (path) => location.pathname === path;

  return (
    <nav className="navbar">
      <div>
        <Link to="/" className="brand-link">
          <img src={logo} alt="Logo" className="brand-logo" />
        </Link>
      </div>

      {/* Show firm name and LMD if employee */}
      {currentUser && currentUser.role === 'employee' && (
        <div
          style={{
            marginLeft: 24,
            fontSize: 15,
            color: '#2563eb',
            fontWeight: 600,
            display: 'flex',
            alignItems: 'center',
            gap: 16,
          }}
        >
          Employee at {firmName || 'Firm'}
          <span style={{ color: '#64748b', fontWeight: 500, fontSize: 14 }}>
            LMD:{' '}
            {currentUser.updatedAt
              ? new Date(currentUser.updatedAt).toLocaleDateString()
              : ''}
          </span>
        </div>
      )}

      <button
        className="menu-toggle"
        onClick={() => setMobileMenuOpen((prev) => !prev)}
        aria-label="Toggle navigation"
      >
        {mobileMenuOpen ? (
          <svg viewBox="0 0 24 24">
            <path
              d="M18 6L6 18M6 6l12 12"
              stroke="currentColor"
              strokeWidth="2"
            />
          </svg>
        ) : (
          <svg viewBox="0 0 24 24">
            <path
              d="M3 6h18M3 12h18M3 18h18"
              stroke="currentColor"
              strokeWidth="2"
            />
          </svg>
        )}
      </button>

      <ul className={`nav-links ${mobileMenuOpen ? 'active' : ''}`}>
        {[
          { to: '/', label: 'Home' },
          { to: '/my-clients', label: 'My Clients' },
          { to: '/our-attorney', label: 'Our Attorneys' },
          { to: '/dashboard', label: 'Dashboard' },
          { to: '/elibrary', label: 'E-Library' },
          { to: '/causelist', label: 'Cause List' },
        ].map((link) => (
          <li key={link.to}>
            <Link to={link.to} className={isActive(link.to) ? 'active' : ''}>
              {link.label}
            </Link>
          </li>
        ))}
        <li className="auth-link">
          <Link
            to={isActive('/login') ? '/signup' : '/login'}
            className={`btn ${isActive('/login') || isActive('/signup') ? 'active' : ''}`}
          >
            {isActive('/login') ? 'Sign Up' : 'Login'}
          </Link>
        </li>
      </ul>
    </nav>
  );
}
