import React from 'react';
import { useAuth } from '../context/client/AuthContext';
import AdminFooter from './admin/footer';
import AttorneyFooter from './attorney/footer';
import ClientFooter from './client/layout/Footer/Footer';
import EmployeeFooter from './employee/footer';

const RoleBasedFooter = () => {
  const { user } = useAuth() || {};

  if (!user) return <ClientFooter />;

  switch (user.role) {
    case 'admin':
      return <AdminFooter />;
    case 'employee':
      return <EmployeeFooter />;
    case 'attorney':
      return <AttorneyFooter />;
    case 'client':
    default:
      return <ClientFooter />;
  }
};

export default RoleBasedFooter;
