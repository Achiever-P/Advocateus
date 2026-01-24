import React, { useState } from 'react';
import {
  validateForm,
  FORGOT_PASSWORD_VALIDATION_RULES,
} from '../utils/validation';
import '../styles/pages/auth.css';

const ForgotPasswordPage = () => {
  const [formData, setFormData] = useState({
    email: '',
  });
  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [message, setMessage] = useState('');

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));

    // Clear error for this field when user starts typing
    if (errors[name]) {
      setErrors((prev) => ({
        ...prev,
        [name]: '',
      }));
    }
  };

  const handleBlur = (e) => {
    const { name } = e.target;
    const fieldErrors = validateForm(
      { [name]: formData[name] },
      { [name]: FORGOT_PASSWORD_VALIDATION_RULES[name] }
    );

    if (fieldErrors[name]) {
      setErrors((prev) => ({
        ...prev,
        [name]: fieldErrors[name],
      }));
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setIsSubmitting(true);

    // Validate all fields
    const validationErrors = validateForm(
      formData,
      FORGOT_PASSWORD_VALIDATION_RULES
    );

    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      setIsSubmitting(false);
      return;
    }

    setErrors({});
    setMessage('OTP sent to your email (mock).');
    // TODO: Implement send OTP logic
    console.log('Forgot password request for:', formData.email);
    setIsSubmitting(false);
  };

  return (
    <div className="auth-container">
      <h2>Forgot Password</h2>
      <form onSubmit={handleSubmit}>
        <div>
          <label>Email</label>
          <input
            type="email"
            name="email"
            value={formData.email}
            onChange={handleInputChange}
            onBlur={handleBlur}
            required
            className={errors.email ? 'error' : ''}
            placeholder="Enter your email address"
          />
          {errors.email && <div className="error">{errors.email}</div>}
        </div>

        {message && <div className="message">{message}</div>}

        <button type="submit" disabled={isSubmitting}>
          {isSubmitting ? 'Sending OTP...' : 'Send OTP'}
        </button>
      </form>
    </div>
  );
};

export default ForgotPasswordPage;
