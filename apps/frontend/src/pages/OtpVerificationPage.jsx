import React, { useState, useEffect } from 'react';
import { validateForm, OTP_VALIDATION_RULES } from '../utils/validation';
import '../styles/pages/auth.css';

const OTP_LENGTH = 6;
const RESEND_TIME = 30; // seconds

const OtpVerificationPage = () => {
  const [formData, setFormData] = useState({
    otp: '',
  });
  const [errors, setErrors] = useState({});
  const [timer, setTimer] = useState(RESEND_TIME);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [message, setMessage] = useState('');

  useEffect(() => {
    if (timer > 0) {
      const interval = setInterval(() => setTimer((t) => t - 1), 1000);
      return () => clearInterval(interval);
    }
  }, [timer]);

  const handleInputChange = (e) => {
    const value = e.target.value.replace(/\D/g, '');
    if (value.length <= OTP_LENGTH) {
      setFormData((prev) => ({
        ...prev,
        otp: value,
      }));

      // Clear error when user starts typing
      if (errors.otp) {
        setErrors((prev) => ({
          ...prev,
          otp: '',
        }));
      }
    }
  };

  const handleBlur = (e) => {
    const fieldErrors = validateForm(
      { otp: formData.otp },
      { otp: OTP_VALIDATION_RULES.otp }
    );

    if (fieldErrors.otp) {
      setErrors((prev) => ({
        ...prev,
        otp: fieldErrors.otp,
      }));
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setIsSubmitting(true);

    // Validate OTP
    const validationErrors = validateForm(formData, OTP_VALIDATION_RULES);

    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      setIsSubmitting(false);
      return;
    }

    setErrors({});
    setMessage('OTP verified (mock).');
    // TODO: Implement OTP verification logic
    console.log('OTP verification with:', formData.otp);
    setIsSubmitting(false);
  };

  const handleResend = () => {
    setTimer(RESEND_TIME);
    setMessage('OTP resent (mock).');
    // TODO: Implement resend OTP logic
  };

  return (
    <div className="auth-container">
      <h2>OTP Verification</h2>
      <form onSubmit={handleSubmit}>
        <div>
          <label>Enter OTP</label>
          <input
            type="text"
            name="otp"
            value={formData.otp}
            onChange={handleInputChange}
            onBlur={handleBlur}
            maxLength={OTP_LENGTH}
            required
            className={errors.otp ? 'error' : ''}
            placeholder="Enter 6-digit OTP"
          />
          {errors.otp && <div className="error">{errors.otp}</div>}
        </div>

        {message && <div className="message">{message}</div>}

        <button type="submit" disabled={isSubmitting}>
          {isSubmitting ? 'Verifying...' : 'Verify OTP'}
        </button>
      </form>

      <div style={{ marginTop: '1em' }}>
        <button
          onClick={handleResend}
          disabled={timer > 0}
          style={{
            background: timer > 0 ? '#9ca3af' : '#2563eb',
            color: '#fff',
            border: 'none',
            padding: '10px 20px',
            borderRadius: '6px',
            cursor: timer > 0 ? 'not-allowed' : 'pointer',
            fontSize: '0.875rem',
          }}
        >
          Resend OTP {timer > 0 ? `(${timer}s)` : ''}
        </button>
      </div>
    </div>
  );
};

export default OtpVerificationPage;
