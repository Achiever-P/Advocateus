import React from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import useAuth from '../../hooks/client/useAuth';
import '../../styles/pages/auth.css';

// Utility to map roles to the dashboard paths
const roleToDashboardPath = {
  client: '/dashboard',
  lawyer: '/attorney-dashboard',
  attorney: '/attorney-dashboard',
  firm: '/admin-dashboard',
  admin: '/admin-dashboard',
  employee: '/employee-dashboard',
};

/**
 * Layout component for authentication pages (login, register, forgot password)
 * Redirects to dashboard if user is already authenticated
 */
const AuthLayout = () => {
  const { isAuthenticated, loading, currentUser } = useAuth();

  // Show loading state
  if (loading) {
    return (
      <div className="auth-loading">
        <div className="spinner-large"></div>
        <p>Loading authentication status...</p>
      </div>
    );
  }

  // Don't redirect automatically - let individual pages handle their own redirects
  // This prevents conflicts with login/signup flows
  if (isAuthenticated && currentUser) {
    console.log(
      '🔍 AuthLayout: User is authenticated, role:',
      currentUser.role
    );
    // Let individual pages handle their own redirects to avoid conflicts
  }

  return (
    <div className="auth-container">
      <Outlet />
    </div>
  );
};

export default AuthLayout;
