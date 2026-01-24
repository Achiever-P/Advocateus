import { GoogleOAuthProvider } from '@react-oauth/google';
import React, { Suspense, lazy, useEffect } from 'react';
import { Toaster } from 'react-hot-toast';
import { Navigate, Route, Routes } from 'react-router-dom';

import { ErrorProvider } from './context/client/ErrorContext';
import { ThemeProvider } from './context/client/ThemeContext';
import { UserProfileProvider } from './context/client/UserProfileContext';

import ErrorBoundary from './components/client/shared/ErrorBoundary/ErrorBoundary';
import LoadingSpinner from './components/client/ui/Loader/LoadingSpinner';
import PendingAppointments from './components/PendingAppointments';
import AuthLayout from './layouts/AuthLayout/AuthLayout';
import DashboardLayout from './layouts/DashboardLayout/DashboardLayout';
import MainLayout from './layouts/MainLayout/MainLayout';

import RootRedirect from './components/client/shared/RootRedirect/RootRedirect';
import Backtop from './components/employee/Backtop';
import Scrolltop from './components/employee/Scrolltotop';
import { useAuth } from './hooks/client/useAuth';

import './App.css';
import './i18n';
import './index.css';

import InviteEmployee from './pages/admin/InviteEmployee.jsx';
import VerifyEmail from './pages/VerifyEmail.jsx';
import Feedback from "./pages/Feedback"; 

// Lazy-loaded components
const LoginPage = lazy(() => import('./pages/LoginPage'));
const SignupUserType = lazy(() => import('./pages/SignupUserType'));
const SignupPage = lazy(() => import('./pages/SignupPage'));
const ForgotPassword = lazy(
  () =>
    import('./components/client/features/auth/ForgotPassword/ForgotPassword')
);
const ResetPassword = lazy(
  () => import('./components/client/features/auth/ResetPassword/ResetPassword')
);
const Dashboard = lazy(() => import('./pages/client/dashboard/Dashboard'));
const Profile = lazy(
  () => import('./components/client/features/profile/Profile')
);
const NotFound = lazy(
  () => import('./components/client/shared/NotFound/NotFound')
);
const DocumentView = lazy(() => import('./pages/admin/DocumentView'));
const Generate = lazy(() => import('./pages/admin/gen'));
const ToDoList = lazy(() => import('./pages/attorney/ToDoList'));

// Public Pages
const Home = lazy(() => import('./pages/client/static/Home'));
const LandingPage = lazy(() => import('./pages/client/static/LandingPage'));
const ServicesPage = lazy(() => import('./pages/client/static/ServicesPage'));
const PrivacyPolicy = lazy(() => import('./pages/public/PrivacyPolicy'));
const TermsOfService = lazy(() => import('./pages/public/TermsOfService'));
const Accessibility = lazy(() => import('./pages/public/Accessibility'));
const NotFoundPage = lazy(() => import('./pages/client/errors/NotFoundPage'));
const ProfilePage = lazy(() => import('./pages/client/profile/ProfilePage'));
const SettingsPage = lazy(() => import('./pages/client/profile/SettingsPage'));
const SettingsPrivacyPage = lazy(
  () => import('./pages/client/profile/SettingsPrivacyPage')
);

const FindLawyersPage = lazy(
  () => import('./pages/client/lawyers/FindLawyersPage')
);
const LawyerDetailPage = lazy(
  () => import('./pages/client/lawyers/LawyerDetailPage')
);
const Version = lazy(() => import('./pages/admin/Version'));

const BookAppointmentPage = lazy(
  () => import('./pages/client/appointments/BookAppointmentPage')
);
const AppointmentsPage = lazy(
  () => import('./pages/client/appointments/AppointmentsPage')
);
const PaymentPage = lazy(() => import('./pages/employee/payments/PaymentPage'));
const InvoiceBillingSystem = lazy(
  () => import('./pages/employee/InvoiceBillingSystem')
);

const ChatRoomPage = lazy(
  () => import('./pages/client/communication/ChatRoomPage')
);
const MessagesPage = lazy(
  () => import('./pages/client/communication/MessagesPage')
);
const VideoCallPage = lazy(
  () => import('./pages/client/communication/VideoCallPage')
);

const DocumentsPage = lazy(
  () => import('./pages/client/documents/DocumentsPage')
);
const CalendarPage = lazy(
  () => import('./pages/client/documents/CalendarPage')
);

const NotificationsPage = lazy(
  () => import('./pages/client/notifications/NotificationsPage')
);
const MyCasesPage = lazy(() => import('./pages/client/cases/MyCasesPage'));
const CauseListPage = lazy(() => import('./pages/client/cases/CauseListPage'));
const ClientEvents = lazy(() => import('./pages/client/cases/Event'));

const AttorneyDashboard = lazy(() => import('./pages/attorney/dashboard'));
const AdminDashboard = lazy(() => import('./pages/admin/dashboard'));
//legal specific routes
const EmployeeDashboard = lazy(() => import('./pages/employee/dashboard'));
const MyFirm = lazy(() => import('./pages/employee/MyFirm'));


// ADDED: Attorney-specific components
const ClientManagement = lazy(
  () => import('./pages/attorney/ClientManagement')
);
const AdminClientManagement = lazy(
  () => import('./pages/attorney/ClientManagement')
);
const CaseList = lazy(() => import('./pages/attorney/CaseList'));
const AttorneyCauseList = lazy(() => import('./pages/attorney/causelist'));
const ELibrary = lazy(() => import('./pages/attorney/elibrary'));
const ComingSoon = lazy(() => import('./pages/common/ComingSoon.jsx'));
const LMD = lazy(() => import('./pages/admin/LMD'));
const AdminProfile = lazy(() => import('./pages/admin/profile'));
const AdminSettings = lazy(() => import('./pages/admin/Settings'));
const FirmSettings = lazy(() => import('./pages/admin/FirmSettings'));
const Reports = lazy(() => import('./pages/admin/Reports'));
const AttorneySettings = lazy(() => import('./pages/attorney/settings'));
const AttorneyAvailability = lazy(
  () => import('./pages/attorney/availability')
);

// ADDED: New Case Component for Admin Dashboard
const NewCase = lazy(() => import('./components/admin/new-case-component'));

// ADDED: New Case Component for Attorney Dashboard
const AttorneyNewCase = lazy(
  () => import('./components/attorney/new-case-component')
);

// ADDED: New Case Component for Client Dashboard
const ClientNewCase = lazy(
  () => import('./components/client/features/dashboard/NewCase')
);

// ADDED: Help & Support Page (Ensure this file is named HelpSupportPage.jsx in src/pages)
const HelpAndSupport = lazy(() => import('./pages/HelpSupportPage'));

// Utility to map roles to dashboard paths
const roleToDashboardPath = {
  client: '/dashboard',
  lawyer: '/attorney-dashboard',
  attorney: '/attorney-dashboard',
  firm: '/admin-dashboard',
  admin: '/admin-dashboard',
  employee: '/employee-dashboard',
};

// ADDED: MyCasesPage for different user roles
const AttorneyMyCasesPage = lazy(() => import('./pages/attorney/MyCasesPage'));
const AdminMyCasesPage = lazy(() => import('./pages/admin/MyCasesPage'));

const ProtectedRoute = ({ children, requiredRole }) => {
  const { isAuthenticated, currentUser } = useAuth();

  // Debug log to see current user role
  console.log('=== PROTECTED ROUTE DEBUG ===');
  console.log('isAuthenticated:', isAuthenticated);
  console.log('currentUser:', currentUser);
  console.log('currentUserRole:', currentUser?.role);
  console.log('requiredRole:', requiredRole);
  console.log('pathname:', window.location.pathname);
  console.log('=== END PROTECTED ROUTE DEBUG ===');

  if (!isAuthenticated) return <Navigate to="/login" replace />;
  if (requiredRole) {
    const allowedRoles = Array.isArray(requiredRole)
      ? requiredRole
      : [requiredRole];
    if (!allowedRoles.includes(currentUser?.role)) {
      // Redirect to the correct dashboard for the user's role
      const redirectPath = roleToDashboardPath[currentUser?.role] || '/home';
      console.log('Redirecting due to role mismatch:', {
        userRole: currentUser?.role,
        allowedRoles,
        redirectPath,
      });
      return <Navigate to={redirectPath} replace />;
    }
  }
  return children;
};

const AuthRoute = ({ children }) => {
  const { isAuthenticated } = useAuth();
  if (isAuthenticated) return <Navigate to="/home" replace />;
  return children;
};

const AllPDFViewer = React.lazy(() => import('./pages/admin/DocumentView'));
const Collaboration = React.lazy(() => import('./pages/admin/Collaboration'));
const PdfGenerationLanding = React.lazy(() => import('./pages/admin/gen'));
const SignPDF = () => <div>Sign PDF Feature Coming Soon</div>;
const ConvertPDF = React.lazy(() => import('./pages/admin/ConvertPDF'));
const ManagePDFs = React.lazy(() => import('./pages/admin/managePDFs'));
const CaptureFile = React.lazy(() => import('./pages/admin/CaptureFile'));
const RcsChatPage = React.lazy(() => import('./pages/admin/RcsChatPage'));
//  ✅  OLD: const RcsChatRoom = React.lazy(() => import('./components/attorney/shared/RcsChatRoom'));
//  ✅  NEW: Import the page-level component, which will include the DashboardLayout
const AttorneyRcsChatPage = React.lazy(
  () => import('./pages/attorney/RcsChatPage')
);
const AttorneyChatPage = React.lazy(() => import('./pages/attorney/ChatPage'));
const AdminNavbar = lazy(() => import('./components/navbars/AdminNavbar'));

const Meeting = React.lazy(
  () => import('./components/attorney/schedule-meeting')
);
const Book = React.lazy(
  () => import('./components/client/features/dashboard/BookAppointment.jsx')
);

function App() {
  // Google OAuth Client ID - you'll need to set this in your environment variables
  const googleClientId =
    process.env.REACT_APP_GOOGLE_CLIENT_ID ||
    '349310284532-trlptk68tfdldmb1hgrrr1ng706givei.apps.googleusercontent.com';

  // ✅ Fetch CSRF token once on app load
  useEffect(() => {
    fetch(`${process.env.REACT_APP_API_BASE_URL}/api/csrf-token`, {
      credentials: 'include',
    })
      .then((res) => res.json())
      .then((data) => {
        console.log('✅ CSRF token fetched:', data.csrfToken);
      })
      .catch((err) => {
        console.error('❌ Failed to fetch CSRF token:', err);
      });
  }, []);

  return (
    <GoogleOAuthProvider clientId={googleClientId}>
      <Toaster position="top-center" reverseOrder={false} />
      <ErrorProvider>
        <ErrorBoundary>
          <ThemeProvider>
            <UserProfileProvider>
              <Suspense fallback={<LoadingSpinner />}>
                <Routes>
                  <Route path="/" element={<RootRedirect />} />
                  <Route
                    path="/home"
                    element={
                      <MainLayout>
                        <Home />
                      </MainLayout>
                    }
                  />
                  <Route
                    path="/services"
                    element={
                      <MainLayout>
                        <ServicesPage />
                      </MainLayout>
                    }
                  />
                  <Route
                    path="/privacy"
                    element={
                      <MainLayout>
                        <PrivacyPolicy />
                      </MainLayout>
                    }
                  />
                  <Route
                    path="/terms"
                    element={
                      <MainLayout>
                        <TermsOfService />
                      </MainLayout>
                    }
                  />
                  <Route
                    path="/accessibility"
                    element={
                      <MainLayout>
                        <Accessibility />
                      </MainLayout>
                    }
                  />

                  <Route
                    path="/verify-email/:token"
                    element={<VerifyEmail />}
                  />

                  {/* Find Lawyers Route */}
                  <Route
                    path="/find-lawyers"
                    element={
                      <ProtectedRoute requiredRole="client">
                        <DashboardLayout>
                          <FindLawyersPage />
                        </DashboardLayout>
                      </ProtectedRoute>
                    }
                  />

                  {/* Auth Routes */}
                  <Route
                    element={
                      <MainLayout>
                        <AuthLayout />
                      </MainLayout>
                    }
                  >
                    <Route path="/login" element={<LoginPage />} />
                    <Route path="/loginPage" element={<LoginPage />} />
                    <Route path="/signup" element={<SignupUserType />} />
                    <Route
                      path="/signup/:accountType"
                      element={<SignupPage />}
                    />
                    <Route
                      path="/auth/signup-type"
                      element={<SignupUserType />}
                    />
                    <Route
                      path="/forgot-password"
                      element={<ForgotPassword />}
                    />
                    <Route
                      path="/auth/forgot-password"
                      element={<ForgotPassword />}
                    />
                    <Route path="/reset-password" element={<ResetPassword />} />
                    <Route
                      path="/auth/reset-password"
                      element={<ForgotPassword />}
                    />
                  </Route>

                  {/* Protected Routes - Client Dashboard */}
                  <Route
                    path="/dashboard"
                    element={
                      <ProtectedRoute requiredRole="client">
                        <DashboardLayout>
                          <Dashboard />
                        </DashboardLayout>
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/employee-dashboard"
                    element={
                      <ProtectedRoute requiredRole="employee">
                        <DashboardLayout>
                          <EmployeeDashboard />
                        </DashboardLayout>
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/employee/my-firm"
                    element={
                      <ProtectedRoute requiredRole="employee">
                        <DashboardLayout>
                          <MyFirm />
                        </DashboardLayout>
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/book-appointment"
                    element={
                      <ProtectedRoute requiredRole="client">
                        <DashboardLayout>
                          <Book />
                        </DashboardLayout>
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/dashboard/appointments"
                    element={
                      <ProtectedRoute requiredRole="client">
                        <DashboardLayout>
                          <AppointmentsPage />
                        </DashboardLayout>
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/dashboard/events"
                    element={
                      <ProtectedRoute requiredRole="client">
                        <DashboardLayout>
                          <ClientEvents />
                        </DashboardLayout>
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/dashboard/documents"
                    element={
                      <ProtectedRoute requiredRole="client">
                        <DashboardLayout>
                          <DocumentsPage />
                        </DashboardLayout>
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/dashboard/cases"
                    element={
                      <ProtectedRoute requiredRole="client">
                        <DashboardLayout>
                          <MyCasesPage />
                        </DashboardLayout>
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/dashboard/new-case"
                    element={
                      <ProtectedRoute requiredRole="client">
                        <DashboardLayout>
                          <ClientNewCase />
                        </DashboardLayout>
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/dashboard/messages"
                    element={
                      <ProtectedRoute requiredRole="client">
                        <DashboardLayout>
                          <MessagesPage />
                        </DashboardLayout>
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/dashboard/settings"
                    element={
                      <ProtectedRoute requiredRole="client">
                        <DashboardLayout>
                          <SettingsPrivacyPage />
                        </DashboardLayout>
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/dashboard/payments"
                    element={
                      <ProtectedRoute requiredRole="client">
                        <DashboardLayout>
                          <PaymentPage />
                        </DashboardLayout>
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/dashboard/calendar"
                    element={
                      <ProtectedRoute requiredRole="client">
                        <DashboardLayout>
                          <CalendarPage />
                        </DashboardLayout>
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/dashboard/billing"
                    element={
                      <ProtectedRoute requiredRole="client">
                        <DashboardLayout>
                          <InvoiceBillingSystem />
                        </DashboardLayout>
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/profile"
                    element={
                      <ProtectedRoute requiredRole={['client']}>
                        <DashboardLayout>
                          <ProfilePage />
                        </DashboardLayout>
                      </ProtectedRoute>
                    }
                  />
                

                  <Route
                    path="/settings"
                    element={
                      <ProtectedRoute>
                        <DashboardLayout>
                          <SettingsPage />
                        </DashboardLayout>
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/notifications"
                    element={
                      <ProtectedRoute>
                        <DashboardLayout>
                          <NotificationsPage />
                        </DashboardLayout>
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/causelist"
                    element={
                      <ProtectedRoute>
                        <DashboardLayout>
                          <ComingSoon title="Cause List — Coming Soon" description="We’re preparing real-time court cause lists with filters and alerts." />
                        </DashboardLayout>
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/lawyers/:id"
                    element={
                      <ProtectedRoute>
                        <DashboardLayout>
                          <LawyerDetailPage />
                        </DashboardLayout>
                      </ProtectedRoute>
                    }
                  />

                  {/* General book appointment route */}
                  <Route
                    path="/book-appointment"
                    element={
                      <ProtectedRoute>
                        <DashboardLayout>
                          <BookAppointmentPage />
                        </DashboardLayout>
                      </ProtectedRoute>
                    }
                  />

                  {/* Specific lawyer book appointment route */}
                  <Route
                    path="/book-appointment/:lawyerId"
                    element={
                      <ProtectedRoute>
                        <DashboardLayout>
                          <BookAppointmentPage />
                        </DashboardLayout>
                      </ProtectedRoute>
                    }
                  />

                  <Route
                    path="/chat/:lawyerId"
                    element={
                      <ProtectedRoute>
                        <DashboardLayout>
                          <ChatRoomPage />
                        </DashboardLayout>
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/video-call/:lawyerId"
                    element={
                      <ProtectedRoute>
                        <DashboardLayout>
                          <VideoCallPage />
                        </DashboardLayout>
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/documents"
                    element={
                      <ProtectedRoute>
                        <DashboardLayout>
                          <DocumentsPage />
                        </DashboardLayout>
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/calendar"
                    element={
                      <ProtectedRoute
                        requiredRole={[
                          'lawyer',
                          'attorney',
                          'admin',
                          'firm',
                          'employee',
                        ]}
                      >
                        <DashboardLayout>
                          <CalendarPage />
                        </DashboardLayout>
                      </ProtectedRoute>
                    }
                  />

                  {/* Attorney Routes */}
                  <Route
                    path="/attorney-dashboard"
                    element={
                      <ProtectedRoute
                        requiredRole={['lawyer', 'attorney', 'employee']}
                      >
                        <DashboardLayout>
                          <AttorneyDashboard />
                        </DashboardLayout>
                      </ProtectedRoute>
                    }
                  />

                  {/* ToDoList Route */}
                  <Route
                    path="/attorney/tasks"
                    element={
                      <ProtectedRoute
                        requiredRole={['lawyer', 'attorney', 'employee']}
                      >
                        <DashboardLayout>
                          <ToDoList />
                        </DashboardLayout>
                      </ProtectedRoute>
                    }
                  />

                  {/* ADDED: Attorney-specific routes */}
                  <Route
                    path="/attorney/clients"
                    element={
                      <ProtectedRoute
                        requiredRole={['lawyer', 'attorney', 'employee']}
                      >
                        <DashboardLayout>
                          <ClientManagement />
                        </DashboardLayout>
                      </ProtectedRoute>
                    }
                  />

                  <Route
                    path="/schedule-meeting"
                    element={
                      <ProtectedRoute
                        requiredRole={[
                          'lawyer',
                          'attorney',
                          'employee',
                          'firm',
                        ]}
                      >
                        <DashboardLayout>
                          <Meeting />
                        </DashboardLayout>
                      </ProtectedRoute>
                    }
                  />
                  {/* FIXED: Path now uses AttorneyMyCasesPage */}
                  <Route
                    path="/attorney/cases"
                    element={
                      <ProtectedRoute
                        requiredRole={['lawyer', 'attorney', 'employee']}
                      >
                        <DashboardLayout>
                          <AttorneyMyCasesPage />
                        </DashboardLayout>
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/attorney/causelist"
                    element={
                      <ProtectedRoute
                        requiredRole={['lawyer', 'attorney', 'employee']}
                      >
                        <DashboardLayout>
                          <ComingSoon title="Cause List — Coming Soon" description="Attorney-focused cause lists with starred cases and reminders are on the way." />
                        </DashboardLayout>
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/attorney/elibrary"
                    element={
                      <ProtectedRoute
                        requiredRole={['lawyer', 'attorney', 'employee']}
                      >
                        <DashboardLayout>
                          <ComingSoon title="E‑Library — Coming Soon" description="A curated legal library with search and bookmarks is being built." />
                        </DashboardLayout>
                      </ProtectedRoute>
                    }
                  />

                  {/* ADDED: Attorney profile/settings routes */}
                  <Route
                    path="/attorney/profile"
                    element={
                      <ProtectedRoute
                        requiredRole={['lawyer', 'attorney', 'employee']}
                      >
                        <DashboardLayout>
                          <ProfilePage />
                        </DashboardLayout>
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/attorney/settings"
                    element={
                      <ProtectedRoute
                        requiredRole={['lawyer', 'attorney', 'employee']}
                      >
                        <DashboardLayout>
                          <AttorneySettings />
                        </DashboardLayout>
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/attorney/availability"
                    element={
                      <ProtectedRoute
                        requiredRole={['lawyer', 'attorney', 'employee']}
                      >
                        <DashboardLayout>
                          <AttorneyAvailability />
                        </DashboardLayout>
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/attorney/rcs"
                    element={
                      <ProtectedRoute
                        requiredRole={['attorney', 'lawyer', 'employee']}
                      >
                        {/* ✅ Corrected route to use DashboardLayout and the page-level component */}
                        <DashboardLayout>
                          <AttorneyRcsChatPage />
                        </DashboardLayout>
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/attorney/chat/:clientId"
                    element={
                      <ProtectedRoute
                        requiredRole={[
                          'lawyer',
                          'attorney',
                          'admin',
                          'firm',
                          'employee',
                        ]}
                      >
                        <AttorneyChatPage />
                      </ProtectedRoute>
                    }
                  />

                  <Route
                    path="/attorney/appointments"
                    element={
                      <ProtectedRoute
                        requiredRole={['lawyer', 'attorney', 'employee']}
                      >
                        <DashboardLayout>
                          <PendingAppointments />
                        </DashboardLayout>
                      </ProtectedRoute>
                    }
                  />

                  <Route
                    path="/attorney/billing"
                    element={
                      <ProtectedRoute
                        requiredRole={['lawyer', 'attorney', 'employee']}
                      >
                        <DashboardLayout>
                          <InvoiceBillingSystem />
                        </DashboardLayout>
                      </ProtectedRoute>
                    }
                  />

                  <Route
                    path="/auth/reset-password"
                    element={
                      <ProtectedRoute
                        requiredRole={[
                          'lawyer',
                          'attorney',
                          'employee',
                          'client',
                        ]}
                      >
                        <DashboardLayout>
                          <ForgotPassword />
                        </DashboardLayout>
                      </ProtectedRoute>
                    }
                  />

                  {/* Admin/Firm Routes */}
                  <Route
                    path="/admin-dashboard"
                    element={
                      <ProtectedRoute requiredRole={['admin', 'firm']}>
                        <DashboardLayout>
                          <AdminDashboard />
                        </DashboardLayout>
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/admin/clients"
                    element={
                      <ProtectedRoute requiredRole={['admin', 'firm']}>
                        <DashboardLayout>
                          <AdminClientManagement />
                        </DashboardLayout>
                      </ProtectedRoute>
                    }
                  />
                  {/* ADDED: New route for Admin My Cases */}
                  <Route
                    path="/admin/cases"
                    element={
                      <ProtectedRoute requiredRole={['admin', 'firm']}>
                        <DashboardLayout>
                          <AdminMyCasesPage />
                        </DashboardLayout>
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/admin/invite-employee"
                    element={
                      <ProtectedRoute requiredRole={['admin', 'firm']}>
                        <DashboardLayout>
                          <InviteEmployee />
                        </DashboardLayout>
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/admin/elibrary"
                    element={
                      <ProtectedRoute requiredRole={['admin', 'firm']}>
                        <DashboardLayout>
                          <ComingSoon title="E‑Library — Coming Soon" description="Firm-wide legal resources and knowledge base will be available soon." />
                        </DashboardLayout>
                      </ProtectedRoute>
                    }
                  />

                  {/* Two-Factor Authentication Placeholder */}
                  <Route
                    path="/security/2fa"
                    element={
                      <ProtectedRoute requiredRole={[ 'client','lawyer','attorney','admin','firm','employee' ]}>
                        <DashboardLayout>
                          <ComingSoon title="Two‑Factor Authentication — Coming Soon" description="Secure your account with OTP or authenticator apps. Setup flow arriving shortly." />
                        </DashboardLayout>
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/admin/lmd"
                    element={
                      <ProtectedRoute
                        requiredRole={['admin', 'firm', 'employee']}
                      >
                        <DashboardLayout>
                          <LMD />
                        </DashboardLayout>
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/admin/invoice-billing"
                    element={
                      <ProtectedRoute requiredRole={['admin', 'firm']}>
                        <DashboardLayout>
                          <InvoiceBillingSystem />
                        </DashboardLayout>
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/admin/profile"
                    element={
                      <ProtectedRoute requiredRole={['admin', 'firm']}>
                        <DashboardLayout>
                          <AdminProfile />
                        </DashboardLayout>
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/admin/settings"
                    element={
                      <ProtectedRoute requiredRole={['admin', 'firm']}>
                        <DashboardLayout>
                          <AdminSettings />
                        </DashboardLayout>
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/admin/firm-settings"
                    element={
                      <ProtectedRoute requiredRole={['admin', 'firm']}>
                        <DashboardLayout>
                          <FirmSettings />
                        </DashboardLayout>
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/admin/reports"
                    element={
                      <ProtectedRoute requiredRole={['admin', 'firm']}>
                        <DashboardLayout>
                          <Reports />
                        </DashboardLayout>
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/new-case-component"
                    element={
                      <ProtectedRoute
                        requiredRole={['admin', 'firm', 'employee']}
                      >
                        <DashboardLayout>
                          <NewCase />
                        </DashboardLayout>
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/attorney/new-case-component"
                    element={
                      <ProtectedRoute
                        requiredRole={[
                          'lawyer',
                          'attorney',
                          'employee',
                          'client',
                        ]}
                      >
                        <DashboardLayout>
                          <AttorneyNewCase />
                        </DashboardLayout>
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/admin/view-document/:id"
                    element={
                      <ProtectedRoute requiredRole={['admin', 'firm']}>
                        <DashboardLayout>
                          <DocumentView />
                        </DashboardLayout>
                      </ProtectedRoute>
                    }
                  />

                  {/* Document Management System Feature Routes */}
                  <Route
                    path="/view-all/:docId"
                    element={
                      <ProtectedRoute
                        requiredRole={['lawyer', 'client', 'admin', 'firm']}
                      >
                        <DashboardLayout>
                          <DocumentView />
                        </DashboardLayout>
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/collaborate"
                    element={
                      <ProtectedRoute requiredRole={['lawyer', 'firm']}>
                        <DashboardLayout>
                          <Collaboration />
                        </DashboardLayout>
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/sign"
                    element={
                      <ProtectedRoute requiredRole={['lawyer', 'client']}>
                        <DashboardLayout>
                          <SignPDF />
                        </DashboardLayout>
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/generate"
                    element={
                      <ProtectedRoute
                        requiredRole={['lawyer', 'admin', 'firm']}
                      >
                        <DashboardLayout>
                          <PdfGenerationLanding />
                        </DashboardLayout>
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/versions/:docId"
                    element={
                      <ProtectedRoute
                        requiredRole={['admin', 'firm', 'client']}
                      >
                        <DashboardLayout>
                          <Version />
                        </DashboardLayout>
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/admin/rcs-chat"
                    element={
                      <ProtectedRoute
                        requiredRole={['admin', 'firm', 'client']}
                      >
                        <DashboardLayout>
                          <RcsChatPage />
                        </DashboardLayout>
                      </ProtectedRoute>
                    }
                  />

                  {/* DMS  Routes */}
                  <Route
                    path="/convert"
                    element={
                      <ProtectedRoute>
                        <DashboardLayout>
                          <ConvertPDF />
                        </DashboardLayout>
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/merge-split"
                    element={
                      <ProtectedRoute>
                        <DashboardLayout>
                          <ManagePDFs />
                        </DashboardLayout>
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/sign"
                    element={
                      <ProtectedRoute>
                        <DashboardLayout>
                          <SignPDF />
                        </DashboardLayout>
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/capture"
                    element={
                      <ProtectedRoute>
                        <DashboardLayout>
                          <CaptureFile />
                        </DashboardLayout>
                      </ProtectedRoute>
                    }
                  />

                  {/* NEW: Help & Support Route */}
                  <Route
                    path="/help-support"
                    element={
                      <ProtectedRoute
                        requiredRole={[
                          'client',
                          'lawyer',
                          'attorney',
                          'admin',
                          'firm',
                          'employee',
                        ]}
                      >
                        <DashboardLayout>
                          <HelpAndSupport />
                        </DashboardLayout>
                      </ProtectedRoute>
                    }
                  />

                  {/* NEW: Feedback Route */}
                    <Route
                      path="/Feedback"
                      element={
                        <ProtectedRoute requiredRole={["client", "lawyer", "attorney", "admin", "firm", "employee"]}>
                          <DashboardLayout>
                            <Feedback />
                          </DashboardLayout>
                        </ProtectedRoute>
                      }
                    />

                  {/* Dashboard Feedback Route for client navbar consistency */}
                    <Route
                      path="/dashboard/feedback"
                      element={
                        <ProtectedRoute requiredRole={["client", "lawyer", "attorney", "admin", "firm", "employee"]}>
                          <DashboardLayout>
                            <Feedback />
                          </DashboardLayout>
                        </ProtectedRoute>
                      }
                    />


                  {/* Payment Public Route */}
                  <Route
                    path="/payment/:appointmentId"
                    element={<PaymentPage />}
                  />

                  <Route
                    path="/unauthorized"
                    element={
                      <MainLayout>
                        <div className="error-page">
                          <h1>Unauthorized</h1>
                        </div>
                      </MainLayout>
                    }
                  />

                  {/* 404 Route */}
                  <Route
                    path="*"
                    element={
                      <MainLayout>
                        <NotFoundPage />
                      </MainLayout>
                    }
                  />
                </Routes>
              </Suspense>
              <Scrolltop />
              <Backtop />
            </UserProfileProvider>
          </ThemeProvider>
        </ErrorBoundary>
      </ErrorProvider>
    </GoogleOAuthProvider>
  );
}

export default App;
