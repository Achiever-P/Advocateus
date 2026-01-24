// src/components/navbars/RoleBasedNavbar.jsx
import React from 'react';
import { useLocation } from 'react-router-dom';
import { useAuth } from '../../context/client/AuthContext';
import AdminNavbar from './AdminNavbar';
import AttorneyNavbar from './AttorneyNavbar';
import ClientNavbar from './ClientNavbar';
import EmployeeNavbar from './EmployeeNavbar';
import './Navbar.css';
import PublicNavbar from './PublicNavbar';

/**
 * Renders the appropriate navbar based on the user's role.
 * Hides on authenticated dashboard routes since those layouts have their own nav.
 */
const RoleBasedNavbar = () => {
  const { currentUser } = useAuth();
  const { pathname } = useLocation();
  console.log('Current path:', pathname);

  // Do not render on dashboard routes (client, attorney, admin dashboards)
  const hideOnRoutes = [
    '/client-dashboard',
    '/dashboard', // This will match /dashboard and all /dashboard/* subroutes
    '/attorney-dashboard',
    '/admin-dashboard',
    '/profile',
    '/settings',
  ];

  // Hide navbar on exact match or subroute
  if (
    hideOnRoutes.some(
      (route) => pathname === route || pathname.startsWith(route + '/')
    )
  ) {
    return null;
  }

  // Public navbar for unauthenticated visitors
  if (!currentUser) {
    return <PublicNavbar />;
  }

  // Authenticated: render by role
  switch (currentUser.role) {
    case 'admin':
      return <AdminNavbar />;

    case 'client':
      return <ClientNavbar />;

    case 'attorney':
    case 'lawyer':
      return <AttorneyNavbar />;

    case 'employee':
      return <EmployeeNavbar />;

    default:
      return <PublicNavbar />;
  }
};

export default RoleBasedNavbar;
