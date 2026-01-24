import React, { Suspense } from 'react';
import { useAuth } from '../../../../context/AuthContext';
import LoadingSpinner from '../../../LoadingSpinner';
import ErrorBoundary from '../../../shared/ErrorBoundary/ErrorBoundary';
import './Dashboard.css';

const Dashboard = () => {
  const { currentUser, loading } = useAuth();

  if (loading) {
    return <LoadingSpinner />;
  }

  if (!currentUser) {
    return (
      <div className="dashboard-error">
        <h2>Authentication Error</h2>
        <p>Please log in to access the dashboard.</p>
      </div>
    );
  }

  return (
    <ErrorBoundary>
      <Suspense fallback={<LoadingSpinner />}>
        <div className="dashboard">
          <h1>Welcome, {currentUser.name || 'User'}!</h1>
          <div className="dashboard-grid">
            <div className="dashboard-card">
              <h3>Recent Cases</h3>
              <p>No recent cases found.</p>
            </div>
            <div className="dashboard-card">
              <h3>Upcoming Appointments</h3>
              <p>No upcoming appointments.</p>
            </div>
            <div className="dashboard-card">
              <h3>Messages</h3>
              <p>No new messages.</p>
            </div>
            <div className="dashboard-card">
              <h3>Documents</h3>
              <p>No recent documents.</p>
            </div>
          </div>
        </div>
      </Suspense>
    </ErrorBoundary>
  );
};

export default Dashboard;
