import React, { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import RoleBasedFooter from '../../components/RoleBasedFooter';
import './mainlayout.css';
import { useTheme } from '../../context/client/ThemeContext';
import PublicNavbar from '../../components/navbars/PublicNavbar';
import AdminNavbar from '../../components/navbars/AdminNavbar';
import AttorneyNavbar from '../../components/navbars/AttorneyNavbar';
import ClientNavbar from '../../components/navbars/ClientNavbar';
import EmployeeNavbar from '../../components/navbars/EmployeeNavbar';
import { useAuth } from '../../hooks/client/useAuth';

const MainLayout = ({ children }) => {
  const location = useLocation();
  const { theme } = useTheme();
  const [scrolled, setScrolled] = useState(false);
  const { isAuthenticated, currentUser } = useAuth();

  // Scroll to top on route change
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [location.pathname]);

  // Handle navbar scrolling shadow
  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 50);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Pages without footer
  const noFooterPages = ['/chat', '/video-call', '/payment', '/login', '/signup', '/forgot-password', '/reset-password'];
  const hideFooter = noFooterPages.some(path => location.pathname.includes(path));

  // Choose navbar based on role
  let NavbarComponent = PublicNavbar;
  if (isAuthenticated && currentUser) {
    switch (currentUser.role) {
      case 'admin':
        NavbarComponent = AdminNavbar;
        break;
      case 'lawyer':
      case 'attorney':
        NavbarComponent = AttorneyNavbar;
        break;
      case 'client':
        NavbarComponent = ClientNavbar;
        break;
      case 'employee':
        NavbarComponent = EmployeeNavbar;
        break;
      default:
        NavbarComponent = PublicNavbar;
    }
  }

  return (
    <div className={`main-layout ${theme}`}>
      <header className={`navbar-wrapper ${scrolled ? 'scrolled' : ''}`}>
        <NavbarComponent />
      </header>

      <main className="main-content">{children}</main>

      {!hideFooter && <RoleBasedFooter />}
    </div>
  );
};

export default MainLayout;
