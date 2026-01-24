// src/pages/LoginPage.jsx
import { GoogleLogin } from '@react-oauth/google';
import { motion } from 'framer-motion';
import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import FacebookLogin from '../components/auth/FacebookLogin';
import api from '../config/api';
import { useAuth } from '../context/client/AuthContext';
import '../styles/pages/SignupGlobal.css';
import { LOGIN_VALIDATION_RULES, validateForm } from '../utils/validation';

const LoginPage = () => {
  const {
    login,
    setUserData,
    isAuthenticated,
    currentUser,
    error: authError,
    setError,
    facebookLogin,
  } = useAuth();
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    email: '',
    password: '',
    rememberMe: false,
  });
  const [errors, setErrors] = useState({});
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isGoogleLoading, setIsGoogleLoading] = useState(false);
  const [isFacebookLoading, setIsFacebookLoading] = useState(false);

  // Redirect away if already logged in
  if (isAuthenticated && currentUser) {
    const roleToDashboardPath = {
      client: '/dashboard',
      lawyer: '/attorney-dashboard',
      firm: '/admin-dashboard',
      admin: '/admin-dashboard',
      employee: '/employee-dashboard',
    };
    const dashboardPath = roleToDashboardPath[currentUser.role] || '/dashboard';
    return <Navigate to={dashboardPath} replace />;
  }

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: '' }));
    }
  };

  const handleBlur = (e) => {
    const { name } = e.target;
    const fieldErrors = validateForm(
      { [name]: formData[name] },
      { [name]: LOGIN_VALIDATION_RULES[name] }
    );
    if (fieldErrors[name]) {
      setErrors((prev) => ({ ...prev, [name]: fieldErrors[name] }));
    } else {
      setErrors((prev) => {
        const copy = { ...prev };
        delete copy[name];
        return copy;
      });
    }
  };

  // Helper function to check if email exists in the system
  const checkEmailExists = async (email) => {
    try {
      const response = await api.post('/v1/auth/check-email', { email });
      return response.data.exists;
    } catch (error) {
      // If endpoint doesn't exist or fails, fallback to original behavior
      console.warn('Email check endpoint not available:', error);
      return true; // Assume email exists to show original error
    }
  };

  const handleSubmit = async (e) => {
    e?.preventDefault();
    e?.stopPropagation();

    setIsSubmitting(true);
    setErrors({}); // Clear previous errors

    const validationErrors = validateForm(formData, LOGIN_VALIDATION_RULES);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      setIsSubmitting(false);
      return;
    }

    try {
      const user = await login(formData.email, formData.password);

      // Role-based redirect
      const roleToDashboardPath = {
        client: '/dashboard',
        lawyer: '/attorney-dashboard',
        firm: '/admin-dashboard',
        admin: '/admin-dashboard',
        employee: '/employee-dashboard',
      };
      const dashboardPath = roleToDashboardPath[user.role] || '/home';
      navigate(dashboardPath);
    } catch (apiError) {
      // Get the error message from the backend
      const errorMessage =
        apiError.message || apiError.response?.data?.message || 'Login failed';

      if (
        errorMessage.toLowerCase().includes('user not registered') ||
        errorMessage.toLowerCase().includes('please sign up')
      ) {
        setErrors({ general: 'User not registered. Please sign up!' });
      } else if (
        errorMessage.toLowerCase().includes('invalid') ||
        errorMessage.toLowerCase().includes('incorrect') ||
        errorMessage.toLowerCase().includes('not found') ||
        apiError.response?.status === 401
      ) {
        setErrors({ general: 'Invalid email or password' });
      } else {
        // For other types of errors, show the original message
        setErrors({ general: errorMessage });
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleGoogleSuccess = async (credentialResponse) => {
    setIsGoogleLoading(true);
    setErrors({});

    try {
      const response = await api.post('/v1/auth/google/login', {
        credential: credentialResponse.credential,
      });

      const data = response.data;

      if (response.status === 200) {
        const token = data.accessToken || data.token;
        const user = data.user;

        if (token && user) {
          setUserData(user, token);
        }

        // Role-based redirect
        const roleToDashboardPath = {
          client: '/dashboard',
          lawyer: '/attorney-dashboard',
          firm: '/admin-dashboard',
          admin: '/admin-dashboard',
          employee: '/employee-dashboard',
        };
        const dashboardPath = roleToDashboardPath[user.role] || '/dashboard';
        navigate(dashboardPath);
      } else {
        setErrors({
          general: data.message || 'Google login failed. Please try again.',
        });
      }
    } catch (error) {
      setErrors({
        general:
          error.response?.data?.message ||
          'Google login failed. Please try again.',
      });
    } finally {
      setIsGoogleLoading(false);
    }
  };

  const handleGoogleError = () => {
    setErrors({ general: 'Google login failed. Please try again.' });
    setIsGoogleLoading(false);
  };

  const handleFacebookSuccess = async (facebookData) => {
    setIsFacebookLoading(true);
    try {
      console.log('🔍 Facebook OAuth login success:', facebookData);

      const response = await api.post('/auth/facebook', {
        access_token: facebookData.accessToken,
      });

      const { user, token } = response.data;
      await login({ email: user.email, password: '' }, token);
      setUserData(user);

      console.log('🔍 Login successful, user data:', user);
      console.log('🔍 User role:', user.role);

      // Role-based redirect section
      const roleToDashboardPath = {
        client: '/dashboard',
        lawyer: '/attorney-dashboard',
        firm: '/admin-dashboard',
        admin: '/admin-dashboard',
        employee: '/employee-dashboard',
      };
      const dashboardPath = roleToDashboardPath[user.role] || '/home';
      navigate(dashboardPath);
    } catch (error) {
      console.error('🔍 Facebook login error:', error);
      setErrors({
        general: error.message || 'Facebook login failed. Please try again.',
      });
    } finally {
      setIsFacebookLoading(false);
    }
  };

  const handleFacebookError = (error) => {
    console.error('🔍 Facebook login error:', error);
    setErrors({ general: error || 'Facebook login failed. Please try again.' });
    setIsFacebookLoading(false);
  };

  return (
    <div className="signup-split-container">
      <div className="signup-split-left">
        <motion.div
          className="signup-form-outer-center"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
        >
          {/* Remove form action and prevent default form submission */}
          <div className="signup-form-main">
            <h2
              className="signup-heading"
              style={{ textAlign: 'center', marginBottom: 8 }}
            >
              Sign In
            </h2>
            <p
              className="signup-desc"
              style={{
                textAlign: 'center',
                marginBottom: 24,
                color: '#6b7280',
                fontWeight: 500,
                fontSize: 16,
              }}
            >
              Welcome back! Please log in to your account.
            </p>

            {(errors.general || authError) && (
              <div
                className="signup-error-main"
                style={{
                  textAlign: 'center',
                  marginBottom: 16,
                  color: '#dc2626',
                  backgroundColor: '#fef2f2',
                  padding: '12px',
                  borderRadius: '8px',
                  border: '1px solid #fecaca',
                }}
              >
                {authError || errors.general}
              </div>
            )}

            {/* Google OAuth Button */}
            <div style={{ marginBottom: 24 }}>
              <GoogleLogin
                onSuccess={handleGoogleSuccess}
                onError={handleGoogleError}
                disabled={isGoogleLoading}
                size="large"
                width="100%"
              />
            </div>

            {/* Facebook OAuth Button */}
            <div style={{ marginBottom: 24 }}>
              <FacebookLogin
                onSuccess={handleFacebookSuccess}
                onError={handleFacebookError}
                isLoading={isFacebookLoading}
                setIsLoading={setIsFacebookLoading}
              />
            </div>

            <div style={{ textAlign: 'center', marginBottom: 24 }}>
              <span style={{ color: '#64748b', fontSize: '14px' }}>OR</span>
            </div>

            <label className="signup-label-main">Email</label>
            <input
              className={`signup-input-main ${errors.email ? 'signup-input-error' : ''}`}
              type="email"
              name="email"
              value={formData.email}
              onChange={handleInputChange}
              onBlur={handleBlur}
              required
              placeholder="you@email.com"
            />
            {errors.email && (
              <div className="signup-error-main">{errors.email}</div>
            )}

            <label className="signup-label-main">Password</label>
            <div style={{ position: 'relative' }}>
              <input
                className={`signup-input-main ${errors.password ? 'signup-input-error' : ''}`}
                type={showPassword ? 'text' : 'password'}
                name="password"
                value={formData.password}
                onChange={handleInputChange}
                onBlur={handleBlur}
                required
                placeholder="Password"
                style={{ paddingRight: 80 }}
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                style={{
                  position: 'absolute',
                  right: 10,
                  top: '50%',
                  transform: 'translateY(-50%)',
                  background: 'none',
                  border: 'none',
                  color: '#2563eb',
                  fontWeight: 600,
                  cursor: 'pointer',
                  fontSize: 14,
                }}
              >
                {showPassword ? 'Hide' : 'Show'}
              </button>
            </div>
            {errors.password && (
              <div className="signup-error-main">{errors.password}</div>
            )}

            <div
              className="password-options"
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                marginTop: 12,
                marginBottom: 20,
              }}
            >
              <label
                className="signup-label-main"
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 8,
                  fontWeight: 500,
                  fontSize: 15,
                  margin: 0,
                }}
              >
                <input
                  type="checkbox"
                  name="rememberMe"
                  checked={formData.rememberMe}
                  onChange={handleInputChange}
                  style={{ width: 16, height: 16 }}
                />
                <span>Remember me</span>
              </label>
              <Link
                to="/auth/reset-password"
                className="forgot-password"
                style={{
                  color: '#2563eb',
                  fontWeight: 600,
                  fontSize: 14,
                  textDecoration: 'none',
                }}
              >
                Forgot Password?
              </Link>
            </div>

            {/* Login button */}
            <motion.button
              type="button"
              onClick={handleSubmit}
              className="btn btn-primary btn-large"
              disabled={isSubmitting || isGoogleLoading}
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.98 }}
            >
              {isSubmitting ? 'Signing In...' : 'Login'}
            </motion.button>

            <div className="signup-login-link">
              Don&apos;t have an account?{' '}
              <Link to="/auth/signup-type">Sign up</Link>
            </div>
          </div>
        </motion.div>
      </div>

      <div
        className="signup-split-right"
        style={{
          backgroundImage: "url('/high-angle-man-working-as-lawyer.jpg')",
          backgroundSize: 'cover',
          backgroundPosition: 'center',
        }}
      >
        <div
          className="signup-split-overlay"
          style={{
            background: 'rgba(30, 41, 59, 0.32)',
            color: '#fff',
            height: '100%',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'center',
            alignItems: 'center',
            textAlign: 'center',
          }}
        >
          <h2
            style={{ color: '#fff', textShadow: '0 2px 8px rgba(0,0,0,0.35)' }}
          >
            Expert Legal Support Awaits
          </h2>
          <p
            style={{ color: '#fff', textShadow: '0 2px 8px rgba(0,0,0,0.35)' }}
          >
            Access your personalized legal dashboard and connect with your
            attorneys
          </p>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;
