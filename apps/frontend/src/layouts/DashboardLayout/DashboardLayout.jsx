import React, { Suspense, useEffect, useRef, useState } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import AdminSidebar from '../../components/admin/AdminSidebar';
import AttorneySidebar from '../../components/attorney/AttorneySidebar';
import ClientSidebar from '../../components/client/ClientSidebar';
import LoadingSpinner from '../../components/client/LoadingSpinner';
import ErrorBoundary from '../../components/client/shared/ErrorBoundary/ErrorBoundary';
import {
  default as AdminNavbar,
  default as FirmNavbar,
} from '../../components/navbars/AdminNavbar';
import AttorneyNavbar from '../../components/navbars/AttorneyNavbar';
import ClientNavbar from '../../components/navbars/ClientNavbar';
import EmployeeNavbar from '../../components/navbars/EmployeeNavbar';
import { useAuth } from '../../context/client/AuthContext';
import './dashboardlayout.css';

const DashboardLayout = ({ children }) => {
  const { currentUser, isAuthenticated, logout, loading } = useAuth();
  const location = useLocation();

  const [sidebarOpen, setSidebarOpen] = useState(() => {
    try {
      const saved = localStorage.getItem('clientSidebarOpen');
      return saved ? JSON.parse(saved) : false; // Collapsed by default on first load
    } catch (error) {
      console.warn('Failed to load sidebar state from localStorage:', error);
      return false;
    }
  });
  const [attorneySidebarOpen, setAttorneySidebarOpen] = useState(false);
  const [adminSidebarOpen, setAdminSidebarOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const userMenuRef = useRef(null);

  // Save sidebar state to localStorage
  useEffect(() => {
    try {
      localStorage.setItem('clientSidebarOpen', JSON.stringify(sidebarOpen));
    } catch (error) {
      console.warn('Failed to save sidebar state to localStorage:', error);
    }
  }, [sidebarOpen]);

  // Auto-close sidebar on mobile
  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth <= 768 && sidebarOpen) {
        setSidebarOpen(false);
      }
    };

    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, [sidebarOpen]);

  // Force re-render on mount
  useEffect(() => {
    const timer = setTimeout(() => {
      window.dispatchEvent(new Event('resize'));
    }, 100);

    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (userMenuRef.current && !userMenuRef.current.contains(e.target)) {
        setUserMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Show loading state while auth is initializing
  if (loading) {
    return <LoadingSpinner />;
  }

  // Show loading state if not authenticated
  if (!isAuthenticated || !currentUser) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  const simpleLayout = (NavbarComponent) => (
    <>
      <NavbarComponent />
      <main className="dashboard-attorney-content">
        <ErrorBoundary>
          <Suspense fallback={<LoadingSpinner />}>{children}</Suspense>
        </ErrorBoundary>
      </main>
    </>
  );

  // ✅ Handle each role with proper navbar and layout
  if (currentUser.role === 'admin') {
    return (
      <>
        <div
          style={{
            position: 'sticky',
            top: 0,
            zIndex: 1000,
            background: 'white',
            borderBottom: '1px solid #e5e7eb',
            boxShadow: '0 2px 4px rgba(0, 0, 0, 0.1)',
            width: '100%',
            minHeight: '64px',
          }}
        >
          <AdminNavbar
            onSidebarToggle={() => setAdminSidebarOpen(!adminSidebarOpen)}
            sidebarOpen={adminSidebarOpen}
          />
        </div>
        <div
          className="dashboard-layout admin-layout"
          style={{ paddingTop: 0 }}
        >
          <AdminSidebar
            isOpen={adminSidebarOpen}
            onToggle={() => setAdminSidebarOpen(!adminSidebarOpen)}
          />
          <div
            className={`dashboard-main ${adminSidebarOpen ? 'with-sidebar' : 'without-sidebar'}`}
          >
            <main className="dashboard-content">
              <ErrorBoundary>
                <Suspense fallback={<LoadingSpinner />}>{children}</Suspense>
              </ErrorBoundary>
            </main>
          </div>
        </div>
      </>
    );
  }

  if (currentUser.role === 'firm') {
    return (
      <>
        <div
          style={{
            position: 'sticky',
            top: 0,
            zIndex: 1000,
            background: 'white',
            borderBottom: '1px solid #e5e7eb',
            boxShadow: '0 2px 4px rgba(0, 0, 0, 0.1)',
            width: '100%',
            minHeight: '64px',
          }}
        >
          <FirmNavbar
            onSidebarToggle={() => setAdminSidebarOpen(!adminSidebarOpen)}
            sidebarOpen={adminSidebarOpen}
          />
        </div>
        <div
          className="dashboard-layout admin-layout"
          style={{ paddingTop: 0 }}
        >
          <AdminSidebar
            isOpen={adminSidebarOpen}
            onToggle={() => setAdminSidebarOpen(!adminSidebarOpen)}
          />
          <div
            className={`dashboard-main ${adminSidebarOpen ? 'with-sidebar' : 'without-sidebar'}`}
          >
            <main className="dashboard-content">
              <ErrorBoundary>
                <Suspense fallback={<LoadingSpinner />}>{children}</Suspense>
              </ErrorBoundary>
            </main>
          </div>
        </div>
      </>
    );
  }

  // Attorney/Lawyer layout with proper error handling
  if (currentUser.role === 'attorney' || currentUser.role === 'lawyer') {
    return (
      <>
        <div
          style={{
            position: 'sticky',
            top: 0,
            zIndex: 1000,
            background: 'white',
            borderBottom: '1px solid #e5e7eb',
            boxShadow: '0 2px 4px rgba(0, 0, 0, 0.1)',
            width: '100%',
            minHeight: '64px',
          }}
        >
          <AttorneyNavbar
            onSidebarToggle={() => setAttorneySidebarOpen(!attorneySidebarOpen)}
            sidebarOpen={attorneySidebarOpen}
          />
        </div>
        <div
          className="dashboard-layout attorney-layout"
          style={{ paddingTop: 0 }}
        >
          <AttorneySidebar
            isOpen={attorneySidebarOpen}
            onToggle={() => setAttorneySidebarOpen(!attorneySidebarOpen)}
          />
          <div
            className={`dashboard-main ${attorneySidebarOpen ? 'with-sidebar' : 'without-sidebar'}`}
          >
            <main className="dashboard-content">
              <ErrorBoundary>
                <Suspense fallback={<LoadingSpinner />}>{children}</Suspense>
              </ErrorBoundary>
            </main>
          </div>
        </div>
      </>
    );
  }

  if (currentUser.role === 'employee') {
    return (
      <>
        <div
          style={{
            position: 'sticky',
            top: 0,
            zIndex: 1000,
            background: 'white',
            borderBottom: '1px solid #e5e7eb',
            boxShadow: '0 2px 4px rgba(0, 0, 0, 0.1)',
            width: '100%',
            minHeight: '64px',
          }}
        >
          <EmployeeNavbar
            onSidebarToggle={() => setAttorneySidebarOpen(!attorneySidebarOpen)}
            sidebarOpen={attorneySidebarOpen}
          />
        </div>
        <div
          className="dashboard-layout attorney-layout"
          style={{ paddingTop: 0 }}
        >
          <AttorneySidebar
            isOpen={attorneySidebarOpen}
            onToggle={() => setAttorneySidebarOpen(!attorneySidebarOpen)}
          />
          <div
            className={`dashboard-main ${attorneySidebarOpen ? 'with-sidebar' : 'without-sidebar'}`}
          >
            <main className="dashboard-content">
              <ErrorBoundary>
                <Suspense fallback={<LoadingSpinner />}>{children}</Suspense>
              </ErrorBoundary>
            </main>
          </div>
        </div>
      </>
    );
  }

  // ✅ Default layout for client
  const toggleSidebar = () => setSidebarOpen((open) => !open);

  return (
    <ErrorBoundary>
      <Suspense fallback={<LoadingSpinner />}>
        <>
          <div
            style={{
              position: 'sticky',
              top: 0,
              zIndex: 1000,
              background: 'white',
              borderBottom: '1px solid #e5e7eb',
              boxShadow: '0 2px 4px rgba(0, 0, 0, 0.1)',
              width: '100%',
              minHeight: '64px',
            }}
          >
            <ClientNavbar
              onSidebarToggle={toggleSidebar}
              sidebarOpen={sidebarOpen}
            />
          </div>
          <div
            className="dashboard-layout client-layout"
            style={{ paddingTop: 0 }}
          >
            <ClientSidebar isOpen={sidebarOpen} onToggle={toggleSidebar} />
            <div
              className={`dashboard-main ${sidebarOpen ? 'with-sidebar' : 'without-sidebar'}`}
            >
              <main className="dashboard-content">
                <ErrorBoundary>
                  <Suspense fallback={<LoadingSpinner />}>{children}</Suspense>
                </ErrorBoundary>
              </main>
            </div>
          </div>
        </>
      </Suspense>
    </ErrorBoundary>
  );
};

export default DashboardLayout;
