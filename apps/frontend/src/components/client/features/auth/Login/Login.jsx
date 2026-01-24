import React, { useCallback, useEffect, useState } from 'react';
import { FaEnvelope, FaEye, FaEyeSlash, FaLock } from 'react-icons/fa';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../../../../../context/client/AuthContext';

import { GoogleLogin } from '@react-oauth/google';
import FacebookLogin from '../../../../components/auth/FacebookLogin';
import '../Auth.css';

const Login = () => {
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    rememberMe: false,
  });
  const [errors, setErrors] = useState({});
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [loginAttempts, setLoginAttempts] = useState(0);
  const [isFacebookLoading, setIsFacebookLoading] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  const { login, isAuthenticated, error: authError, setUserData } = useAuth();

  // Get redirect path from location state or default to dashboard
  const from = location.state?.from?.pathname || '/dashboard';

  useEffect(() => {
    if (isAuthenticated) {
      navigate(from, { replace: true });
    }
  }, [isAuthenticated, navigate, from]);

  const validateForm = useCallback(() => {
    const newErrors = {};

    // Email validation
    if (!formData.email) {
      newErrors.email = 'Email is required';
    } else if (
      !/^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i.test(formData.email)
    ) {
      newErrors.email = 'Please enter a valid email address';
    }

    // Password validation
    if (!formData.password) {
      newErrors.password = 'Password is required';
    }

    return newErrors;
  }, [formData]);

  const userData = JSON.parse(localStorage.getItem('userData'));
  console.log('Logged in user ID:', userData?.id);

  const handleChange = useCallback(
    (e) => {
      const { name, value, type, checked } = e.target;
      setFormData((prev) => ({
        ...prev,
        [name]: type === 'checkbox' ? checked : value,
      }));

      // Clear error when user starts typing
      if (errors[name]) {
        setErrors((prev) => ({
          ...prev,
          [name]: '',
        }));
      }
    },
    [errors]
  );

  const handleSubmit = async (e) => {
    e.preventDefault();

    const newErrors = validateForm();
    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    if (loginAttempts >= 5) {
      setErrors({
        general: 'Too many login attempts. Please try again after 15 minutes.',
      });
      return;
    }

    setIsLoading(true);

    try {
      await login(formData.email, formData.password);
      if (formData.rememberMe) {
        localStorage.setItem('rememberedEmail', formData.email);
      } else {
        localStorage.removeItem('rememberedEmail');
      }
    } catch (error) {
      setLoginAttempts((prev) => prev + 1);
      setErrors({
        general: error.message || 'User not registered. Please sign up!',
      });
    } finally {
      setIsLoading(false);
    }
  };

  const togglePasswordVisibility = useCallback(() => {
    setShowPassword((prev) => !prev);
  }, []);

  // Load remembered email on component mount
  useEffect(() => {
    const rememberedEmail = localStorage.getItem('rememberedEmail');
    if (rememberedEmail) {
      setFormData((prev) => ({
        ...prev,
        email: rememberedEmail,
        rememberMe: true,
      }));
    }
  }, []);

  const handleGoogleSuccess = async (credentialResponse) => {
    console.log('Google login success:', credentialResponse);

    try {
      setIsLoading(true);

      // Clear any existing errors
      setErrors({});

      // Clear all authentication data before Google auth to prevent old data from persisting
      localStorage.removeItem('token');
      localStorage.removeItem('authToken');
      localStorage.removeItem('userData');
      localStorage.removeItem('rememberedEmail');
      localStorage.removeItem('csrfToken');

      // Clear any login attempt tracking
      const keysToRemove = [];
      for (let i = 0; i < localStorage.length; i++) {
        const key = localStorage.key(i);
        if (
          key &&
          (key.startsWith('login_attempts:') ||
            key.startsWith('login_lockout:'))
        ) {
          keysToRemove.push(key);
        }
      }
      keysToRemove.forEach((key) => localStorage.removeItem(key));

      // Make API call to backend with Google token
      const response = await fetch('http://localhost:5001/api/auth/google', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
        body: JSON.stringify({
          token: credentialResponse.credential,
          accountType: 'client', // TODO: Dynamically set this if needed
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Google authentication failed');
      }

      const data = await response.json();

      // Store authentication data in context and localStorage
      setUserData(data.user, data.token);

      // Role-based redirect
      const role = data.user?.role;
      if (role === 'client') {
        navigate('/dashboard', { replace: true });
      } else if (role === 'lawyer' || role === 'attorney') {
        navigate('/attorney-dashboard', { replace: true });
      } else if (role === 'employee') {
        navigate('/employee-dashboard', { replace: true });
      } else {
        navigate('/', { replace: true }); // fallback
      }
    } catch (error) {
      console.error('Google authentication error:', error);
      setErrors({
        general:
          error.message || 'Google authentication failed. Please try again.',
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleGoogleError = () => {
    alert('Google login failed');
  };

  const handleFacebookSuccess = async (facebookData) => {
    setIsFacebookLoading(true);
    try {
      const response = await fetch(
        'http://localhost:5001/api/auth/facebook/login',
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          credentials: 'include',
          body: JSON.stringify({
            accessToken: facebookData.accessToken,
          }),
        }
      );

      if (!response.ok) {
        // If user doesn't exist, try to sign up
        if (response.status === 404) {
          const signupResponse = await fetch(
            'http://localhost:5001/api/auth/facebook',
            {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              credentials: 'include',
              body: JSON.stringify({
                accessToken: facebookData.accessToken,
                role: 'client',
              }),
            }
          );

          if (!signupResponse.ok) {
            const errorData = await signupResponse.json();
            throw new Error(errorData.message || 'Facebook signup failed');
          }

          const signupData = await signupResponse.json();
          setUserData(signupData.user, signupData.token);
          navigate('/dashboard', { replace: true });
        } else {
          const errorData = await response.json();
          throw new Error(
            errorData.message || 'Facebook authentication failed'
          );
        }
      } else {
        const data = await response.json();
        setUserData(data.user, data.token);
        navigate('/dashboard', { replace: true });
      }
    } catch (error) {
      setErrors({
        general:
          error.message || 'Facebook authentication failed. Please try again.',
      });
    } finally {
      setIsFacebookLoading(false);
    }
  };

  const handleFacebookError = (error) => {
    console.error('Facebook login failed:', error);
    setIsFacebookLoading(false);
    setErrors({
      general: 'Facebook login failed. Please try again.',
    });
  };

  return (
    <div className="auth-container">
      <div className="auth-card">
        <div className="auth-card-left">
          <div className="auth-info">
            <h2>Welcome Back</h2>
            <p>
              Access your legal services account and manage your cases
              efficiently.
            </p>
            <div className="auth-features">
              <div className="feature">
                <div className="feature-icon">
                  <FaEnvelope />
                </div>
                <div className="feature-text">
                  <h4>Expert Legal Consultation</h4>
                  <p>Connect with verified lawyers</p>
                </div>
              </div>
              <div className="feature">
                <div className="feature-icon">
                  <FaLock />
                </div>
                <div className="feature-text">
                  <h4>Secure Communication</h4>
                  <p>End-to-end encrypted meetings</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="auth-card-right">
          <div className="auth-form-container">
            <h3>Sign In</h3>

            {(errors.general || authError) && (
              <div
                className="error-message general"
                role="alert"
                aria-live="polite"
              >
                {errors.general || authError}
              </div>
            )}

            <form onSubmit={handleSubmit} className="auth-form" noValidate>
              <div className="form-group">
                <label htmlFor="email">Email Address</label>
                <div className="input-group">
                  <span className="input-icon" aria-hidden="true">
                    <FaEnvelope />
                  </span>
                  <input
                    type="email"
                    id="email"
                    name="email"
                    placeholder="your@email.com"
                    value={formData.email}
                    onChange={handleChange}
                    className={errors.email ? 'error' : ''}
                    aria-invalid={!!errors.email}
                    aria-describedby={errors.email ? 'email-error' : undefined}
                    autoComplete="email"
                    required
                    autoCapitalize="none"
                    spellCheck="false"
                  />
                </div>
                {errors.email && (
                  <div
                    className="error-message"
                    id="email-error"
                    role="alert"
                    aria-live="polite"
                  >
                    {errors.email}
                  </div>
                )}
              </div>

              <div className="form-group">
                <div className="password-label-group">
                  <label htmlFor="password">Password</label>
                  <Link to="/forgot-password" className="forgot-password">
                    Forgot Password?
                  </Link>
                </div>
                <div className="input-group">
                  <span className="input-icon" aria-hidden="true">
                    <FaLock />
                  </span>
                  <input
                    type={showPassword ? 'text' : 'password'}
                    id="password"
                    name="password"
                    placeholder="Enter your password"
                    value={formData.password}
                    onChange={handleChange}
                    className={errors.password ? 'error' : ''}
                    aria-invalid={!!errors.password}
                    aria-describedby={
                      errors.password ? 'password-error' : undefined
                    }
                    autoComplete="current-password"
                    required
                    autoCapitalize="none"
                    spellCheck="false"
                  />
                  <button
                    type="button"
                    className="toggle-password"
                    onClick={togglePasswordVisibility}
                    aria-label={
                      showPassword ? 'Hide password' : 'Show password'
                    }
                    aria-pressed={showPassword}
                  >
                    {showPassword ? <FaEyeSlash /> : <FaEye />}
                  </button>
                </div>
                {errors.password && (
                  <div
                    className="error-message"
                    id="password-error"
                    role="alert"
                    aria-live="polite"
                  >
                    {errors.password}
                  </div>
                )}
              </div>

              <div className="remember-me">
                <label
                  htmlFor="rememberMe"
                  style={{ marginLeft: '0.5rem', cursor: 'pointer' }}
                >
                  <input
                    type="checkbox"
                    id="rememberMe"
                    name="rememberMe"
                    checked={formData.rememberMe}
                    onChange={handleChange}
                  />
                  <span>Remember me</span>
                </label>
              </div>

              <button
                type="submit"
                className="btn btn-primary btn-full"
                disabled={isLoading || loginAttempts >= 5}
                aria-busy={isLoading}
                aria-describedby={
                  loginAttempts >= 5 ? 'login-attempts-error' : undefined
                }
              >
                {isLoading && (
                  <span className="spinner" aria-hidden="true"></span>
                )}
                <span>{isLoading ? 'Signing In...' : 'Sign In'}</span>
              </button>

              {loginAttempts >= 5 && (
                <div
                  id="login-attempts-error"
                  className="error-message"
                  role="alert"
                  aria-live="polite"
                >
                  Too many login attempts. Please try again after 15 minutes.
                </div>
              )}
            </form>

            <div className="auth-divider">
              <span>OR</span>
            </div>

            <div className="social-login">
              <GoogleLogin
                onSuccess={handleGoogleSuccess}
                onError={handleGoogleError}
              />
              <div style={{ marginTop: '12px' }}>
                <FacebookLogin
                  onSuccess={handleFacebookSuccess}
                  onError={handleFacebookError}
                  isLoading={isFacebookLoading}
                  setIsLoading={setIsFacebookLoading}
                />
              </div>
            </div>

            <div className="auth-footer">
              <p>
                Don't have an account?{' '}
                <Link to="/signup" className="auth-link">
                  Sign Up
                </Link>
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;
