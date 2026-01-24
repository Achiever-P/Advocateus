import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/client/AuthContext';
import LoadingSpinner from '../components/ui/Loader/LoadingSpinner'; // or use <div>Loading...</div>

const roleToDashboardPath = {
  lawyer: '/attorney-dashboard',
  attorney: '/attorney-dashboard',
  firm: '/admin-dashboard',
  admin: '/admin-dashboard',
  employee: '/employee-dashboard',
};

const ProtectedRoute = ({ children, allowedRoles }) => {
  const { isAuthenticated, loading, currentUser } = useAuth();

  if (loading) return <LoadingSpinner />;

  if (!isAuthenticated || !currentUser) {
    return <Navigate to="/home" replace />;
  }

  if (allowedRoles && !allowedRoles.includes(currentUser.role)) {
    const redirectPath = roleToDashboardPath[currentUser.role] || '/dashboard';
    return <Navigate to={redirectPath} replace />;
  }

  return children;
};

export default ProtectedRoute;
