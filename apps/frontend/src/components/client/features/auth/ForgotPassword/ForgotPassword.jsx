import axios from 'axios';
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import './forgotpassword.css';

const ForgotPassword = () => {
  // Step management
  const [currentStep, setCurrentStep] = useState(1); // 1: Email, 2: OTP, 3: New Password
  const navigate = useNavigate();

  // Form data
  const [email, setEmail] = useState('');
  const [otp, setOtp] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [resetToken, setResetToken] = useState('');

  // UI state
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [message, setMessage] = useState('');
  const [messageType, setMessageType] = useState('');

  // Prefer the same base URL variable used elsewhere; fall back to REACT_APP_API_URL, then default
  const API_BASE =
    process.env.REACT_APP_API_BASE_URL ||
    process.env.REACT_APP_API_URL ||
    'http://localhost:5001';
  const apiUrl = `${API_BASE}/api`;

  // Step 1: Send OTP to email
  const handleSendOTP = async (e) => {
    e.preventDefault();
    if (!email) {
      setMessage('Please enter your email address');
      setMessageType('error');
      return;
    }

    setIsSubmitting(true);
    setMessage('');
    setMessageType('');

    try {
      const response = await axios.post(`${apiUrl}/auth/forgot-password`, {
        email: email.trim().toLowerCase(),
      });
      if (response.data.success) {
        setMessage('OTP sent successfully! Check your email.');
        setMessageType('success');
        setCurrentStep(2);
      }
    } catch (error) {
      const errorMessage =
        error.response?.data?.message || 'Error sending OTP. Please try again.';
      setMessage(errorMessage);
      setMessageType('error');
    } finally {
      setIsSubmitting(false);
    }
  };

  // Step 2: Verify OTP
  const handleVerifyOTP = async (e) => {
    e.preventDefault();
    if (!otp || otp.length !== 6) {
      setMessage('Please enter a valid 6-digit OTP');
      setMessageType('error');
      return;
    }

    setIsSubmitting(true);
    setMessage('');
    setMessageType('');

    try {
      const response = await axios.post(`${apiUrl}/auth/verify-otp`, {
        email: email.trim().toLowerCase(),
        otp,
      });
      if (response.data.success) {
        setResetToken(response.data.resetToken);
        setMessage('OTP verified successfully!');
        setMessageType('success');
        setCurrentStep(3);
      }
    } catch (error) {
      const errorMessage =
        error.response?.data?.message || 'Invalid OTP. Please try again.';
      setMessage(errorMessage);
      setMessageType('error');
    } finally {
      setIsSubmitting(false);
    }
  };

  // Step 3: Reset Password
  const handleResetPassword = async (e) => {
    e.preventDefault();
    if (!newPassword || newPassword.length < 8) {
      setMessage('Password must be at least 8 characters long');
      setMessageType('error');
      return;
    }
    if (newPassword !== confirmPassword) {
      setMessage('Passwords do not match');
      setMessageType('error');
      return;
    }

    setIsSubmitting(true);
    setMessage('');
    setMessageType('');

    try {
      const response = await axios.post(`${apiUrl}/auth/reset-password`, {
        token: resetToken,
        password: newPassword,
      });
      if (response.data.success) {
        setMessage('Password reset successful! Redirecting to login...');
        setMessageType('success');
        setTimeout(() => {
          navigate('/login');
        }, 2000);
      }
    } catch (error) {
      const errorMessage =
        error.response?.data?.message ||
        'Error resetting password. Please try again.';
      setMessage(errorMessage);
      setMessageType('error');
    } finally {
      setIsSubmitting(false);
    }
  };

  // Resend OTP
  const handleResendOTP = async () => {
    setIsSubmitting(true);
    setMessage('');
    setMessageType('');

    try {
      const response = await axios.post(`${apiUrl}/auth/resend-otp`, {
        email: email.trim().toLowerCase(),
      });
      if (response.data.success) {
        setMessage('New OTP sent successfully!');
        setMessageType('success');
        setOtp(''); // Clear previous OTP
      }
    } catch (error) {
      const errorMessage =
        error.response?.data?.message ||
        'Error resending OTP. Please try again.';
      setMessage(errorMessage);
      setMessageType('error');
    } finally {
      setIsSubmitting(false);
    }
  };

  // Go back to previous step
  const handleBackStep = () => {
    setMessage('');
    setMessageType('');
    if (currentStep === 2) {
      setCurrentStep(1);
      setOtp('');
    } else if (currentStep === 3) {
      setCurrentStep(2);
      setNewPassword('');
      setConfirmPassword('');
    }
  };

  return (
    <div className="forgot-password-container">
      <div className="forgot-password-card">
        <div className="card-header">
          <h2>
            {currentStep === 1 && 'Forgot Password'}
            {currentStep === 2 && 'Enter OTP'}
            {currentStep === 3 && 'Set New Password'}
          </h2>
          <p>
            {currentStep === 1 &&
              "Enter your email and we'll send you an OTP to reset your password"}
            {currentStep === 2 && `Enter the 6-digit code sent to ${email}`}
            {currentStep === 3 && 'Create your new password'}
          </p>
        </div>

        {/* Progress indicator */}
        <div className="progress-steps">
          <div className={`step ${currentStep >= 1 ? 'active' : ''}`}>
            <span>1</span>
            <label>Email</label>
          </div>
          <div className={`step ${currentStep >= 2 ? 'active' : ''}`}>
            <span>2</span>
            <label>OTP</label>
          </div>
          <div className={`step ${currentStep >= 3 ? 'active' : ''}`}>
            <span>3</span>
            <label>Password</label>
          </div>
        </div>

        {message && <div className={`message ${messageType}`}>{message}</div>}

        {/* Step 1: Email Input */}
        {currentStep === 1 && (
          <form onSubmit={handleSendOTP}>
            <div className="form-group">
              <label htmlFor="email">Email Address</label>
              <input
                type="email"
                id="email"
                placeholder="Enter your email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>

            <button
              type="submit"
              className={`btn btn-primary btn-full ${isSubmitting ? 'loading' : ''}`}
              disabled={isSubmitting}
            >
              {isSubmitting ? (
                <>
                  <span className="spinner"></span>
                  Sending OTP...
                </>
              ) : (
                'Send OTP'
              )}
            </button>
          </form>
        )}

        {/* Step 2: OTP Verification */}
        {currentStep === 2 && (
          <form onSubmit={handleVerifyOTP}>
            <div className="form-group">
              <label htmlFor="otp">6-Digit OTP</label>
              <input
                type="text"
                id="otp"
                placeholder="Enter 6-digit OTP"
                value={otp}
                onChange={(e) =>
                  setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))
                }
                maxLength="6"
                pattern="[0-9]{6}"
                required
              />
            </div>

            <button
              type="submit"
              className={`btn btn-primary btn-full ${isSubmitting ? 'loading' : ''}`}
              disabled={isSubmitting}
            >
              {isSubmitting ? (
                <>
                  <span className="spinner"></span>
                  Verifying...
                </>
              ) : (
                'Verify OTP'
              )}
            </button>

            <div className="otp-actions">
              <button
                type="button"
                className="btn btn-link"
                onClick={handleResendOTP}
                disabled={isSubmitting}
              >
                Resend OTP
              </button>
              <button
                type="button"
                className="btn btn-link"
                onClick={handleBackStep}
              >
                Change Email
              </button>
            </div>
          </form>
        )}

        {/* Step 3: New Password */}
        {currentStep === 3 && (
          <form onSubmit={handleResetPassword}>
            <div className="form-group">
              <label htmlFor="newPassword">New Password</label>
              <input
                type="password"
                id="newPassword"
                placeholder="Enter new password (min 8 characters)"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                minLength="8"
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="confirmPassword">Confirm Password</label>
              <input
                type="password"
                id="confirmPassword"
                placeholder="Confirm your new password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                minLength="8"
                required
              />
            </div>

            <button
              type="submit"
              className={`btn btn-primary btn-full ${isSubmitting ? 'loading' : ''}`}
              disabled={isSubmitting}
            >
              {isSubmitting ? (
                <>
                  <span className="spinner"></span>
                  Resetting...
                </>
              ) : (
                'Reset Password'
              )}
            </button>

            <div className="password-actions">
              <button
                type="button"
                className="btn btn-link"
                onClick={handleBackStep}
              >
                Back to OTP
              </button>
            </div>
          </form>
        )}

        <div className="forgot-password-footer">
          <p>
            Remember your password? <Link to="/login">Log In</Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default ForgotPassword;
