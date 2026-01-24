import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../../../../context/client/AuthContext';
import LoadingSpinner from '../../ui/Loader/LoadingSpinner';

// Utility to map roles to dashboard paths
const roleToDashboardPath = {
  client: '/dashboard',
  lawyer: '/attorney-dashboard',
  attorney: '/attorney-dashboard',
  firm: '/admin-dashboard',
  admin: '/admin-dashboard',
  employee: '/employee-dashboard',
};

const RootRedirect = () => {
  const { isAuthenticated, loading, currentUser } = useAuth();

  if (loading) {
    return <LoadingSpinner />;
  }

  // If user is authenticated, redirect to appropriate dashboard based on role
  if (isAuthenticated && currentUser) {
    const dashboardPath = roleToDashboardPath[currentUser.role] || '/dashboard';
    return <Navigate to={dashboardPath} replace />;
  }

  // If user is not authenticated, redirect to home
  return <Navigate to="/home" replace />;
};

export default RootRedirect;
