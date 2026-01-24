import React, { useCallback, useState } from 'react';
import useForm from '../../../../../hooks/client/useForm';

import { useAuth } from '../../../../../context/client/AuthContext';

import { FaEnvelope, FaLock, FaUser } from 'react-icons/fa';
import { Link, useNavigate } from 'react-router-dom';
import AU_Logo from '../../../../../assets/client assets/images/AU-Logo.png';
import '../Auth.css';

import * as yup from 'yup';

const Register = () => {
  const { signup } = useAuth();
  const navigate = useNavigate();

  // Define Yup validation schema
  const validationSchema = yup.object().shape({
    name: yup.string().required('Full Name is required'),
    email: yup
      .string()
      .email('Invalid email address')
      .required('Email is required'),
    phone: yup
      .string()
      .matches(/^\d{10}$/, 'Phone number must be 10 digits')
      .required('Phone Number is required'),
    password: yup
      .string()
      .min(8, 'Password must be at least 8 characters')
      .matches(
        /(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/,
        'Password must contain at least one uppercase letter, one lowercase letter, and one number'
      )
      .required('Password is required'),
    idProof: yup
      .mixed()
      .required('ID proof is required')
      .test(
        'fileSize',
        'File size must be less than 5MB',
        (value) => value && value.size <= 5 * 1024 * 1024
      )
      .test(
        'fileType',
        'Only JPEG, PNG and PDF files are allowed',
        (value) =>
          value &&
          ['image/jpeg', 'image/png', 'application/pdf'].includes(value.type)
      ),
    agreeTerms: yup
      .boolean()
      .oneOf([true], 'You must agree to the terms and conditions')
      .required('You must agree to the terms and conditions'),
  });

  // Use the useForm hook
  const {
    values,
    errors,
    touched,
    handleChange,
    handleBlur,
    handleSubmit,
    setValues,
  } = useForm(
    {
      name: '',
      email: '',
      phone: '',
      password: '',
      idProof: null,
      agreeTerms: false,
    },
    validationSchema
  );

  const [isLoading, setIsLoading] = useState(false);
  const [generalError, setGeneralError] = useState('');
  const [filePreview, setFilePreview] = useState(null);

  // Show preview for image files
  const handleFilePreview = useCallback(
    (e) => {
      const file = e.target.files && e.target.files[0];
      if (file && file.type.startsWith('image/')) {
        const reader = new FileReader();
        reader.onloadend = () => setFilePreview(reader.result);
        reader.readAsDataURL(file);
      } else {
        setFilePreview(null);
      }
    },
    [setFilePreview]
  );

  // This onSubmit will be passed to useForm's handleSubmit
  const onSubmit = async (formData) => {
    setIsLoading(true);
    setGeneralError('');
    try {
      console.log('Starting form submission with data:', {
        ...formData,
        idProof: formData.idProof ? formData.idProof.name : null,
      });

      if (!formData.idProof) {
        setGeneralError('Please upload your ID proof.');
        setIsLoading(false);
        return;
      }

      const data = new FormData();
      data.append('name', formData.name.trim());
      data.append('email', formData.email.trim());
      data.append('phone', formData.phone.trim());
      data.append('password', formData.password);
      data.append('idProof', formData.idProof);
      data.append('agreeTerms', formData.agreeTerms.toString());

      // Debug log
      console.log('FormData entries:');
      for (let [key, value] of data.entries()) {
        console.log(`${key}: ${value instanceof File ? value.name : value}`);
      }

      const response = await signup(data);
      if (response) {
        console.log('Signup successful:', response);
        navigate('/dashboard', { replace: true });
      }
    } catch (error) {
      console.error('Signup failed:', error);
      setGeneralError(
        error.message || 'Registration failed. Please try again.'
      );
      // Scroll to the error message
      const errorElement = document.querySelector('.error-message.general');
      if (errorElement) {
        errorElement.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
      // Don't navigate on error
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="auth-container">
      <div className="auth-card">
        <div className="auth-card-left">
          <div className="auth-info">
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '0.7rem',
                marginBottom: '1.5rem',
              }}
            >
              <img
                src={AU_Logo}
                alt="AdvocateUs Logo"
                style={{ width: '48px', height: '48px' }}
              />
              <h2>Join AdvocateUs</h2>
            </div>
            <p>
              Create your account to access legal services and manage your cases
              efficiently.
            </p>
            <div className="auth-features">
              <div className="feature">
                <div className="feature-icon">
                  <FaUser />
                </div>
                <div className="feature-text">
                  <h4>Personalized Dashboard</h4>
                  <p>Track your cases and appointments</p>
                </div>
              </div>
              <div className="feature">
                <div className="feature-icon">
                  <FaEnvelope />
                </div>
                <div className="feature-text">
                  <h4>Stay Connected</h4>
                  <p>Get updates and notifications</p>
                </div>
              </div>
            </div>
          </div>
        </div>
        <div className="auth-card-right">
          <div className="auth-form-container">
            <h3>Create Account</h3>
            {generalError && (
              <div
                className="error-message general"
                role="alert"
                style={{
                  backgroundColor: '#fee2e2',
                  border: '1px solid #ef4444',
                  borderRadius: '4px',
                  padding: '12px',
                  marginBottom: '20px',
                  color: '#dc2626',
                  fontWeight: '500',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                }}
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="20"
                  height="20"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <circle cx="12" cy="12" r="10"></circle>
                  <line x1="12" y1="8" x2="12" y2="12"></line>
                  <line x1="12" y1="16" x2="12.01" y2="16"></line>
                </svg>
                {generalError}
              </div>
            )}
            <form onSubmit={handleSubmit(onSubmit)} className="auth-form">
              <div className="form-group">
                <label htmlFor="name">Full Name</label>
                <div className="input-group">
                  <span className="input-icon">
                    <FaUser />
                  </span>
                  <input
                    type="text"
                    id="name"
                    name="name"
                    value={values.name}
                    onChange={handleChange}
                    onBlur={handleBlur}
                    className={touched.name && errors.name ? 'error' : ''}
                    required
                  />
                </div>
                {touched.name && errors.name && (
                  <div className="error-message">{errors.name}</div>
                )}
              </div>
              <div className="form-group">
                <label htmlFor="email">Email</label>
                <div className="input-group">
                  <span className="input-icon">
                    <FaEnvelope />
                  </span>
                  <input
                    type="email"
                    id="email"
                    name="email"
                    value={values.email}
                    onChange={handleChange}
                    onBlur={handleBlur}
                    className={touched.email && errors.email ? 'error' : ''}
                    required
                  />
                </div>
                {touched.email && errors.email && (
                  <div className="error-message">{errors.email}</div>
                )}
              </div>
              <div className="form-group">
                <label htmlFor="phone">Phone Number</label>
                <div className="input-group">
                  <span className="input-icon">
                    <FaUser />
                  </span>
                  <input
                    type="tel"
                    id="phone"
                    name="phone"
                    value={values.phone}
                    onChange={handleChange}
                    onBlur={handleBlur}
                    className={touched.phone && errors.phone ? 'error' : ''}
                    required
                  />
                </div>
                {touched.phone && errors.phone && (
                  <div className="error-message">{errors.phone}</div>
                )}
              </div>
              <div className="form-group">
                <label htmlFor="password">Password</label>
                <div className="input-group">
                  <span className="input-icon">
                    <FaLock />
                  </span>
                  <input
                    type="password"
                    id="password"
                    name="password"
                    value={values.password}
                    onChange={handleChange}
                    onBlur={handleBlur}
                    className={
                      touched.password && errors.password ? 'error' : ''
                    }
                    required
                  />
                </div>
                {touched.password && errors.password && (
                  <div className="error-message">{errors.password}</div>
                )}
              </div>
              <div className="form-group">
                <label htmlFor="idProof">ID Proof (Aadhar, PAN, etc.)</label>
                <input
                  type="file"
                  id="idProof"
                  name="idProof"
                  accept=".pdf,.jpg,.jpeg,.png"
                  onChange={(e) => {
                    const file = e.target.files[0];
                    if (file) {
                      // Update state and trigger validation via handleChange from useForm
                      handleChange({
                        target: { name: 'idProof', value: file, type: 'file' },
                      });
                      handleFilePreview(e);
                    }
                  }}
                  className={touched.idProof && errors.idProof ? 'error' : ''}
                  required
                />
                {filePreview && (
                  <div className="file-preview">
                    <img src={filePreview} alt="ID Proof Preview" />
                  </div>
                )}
                <div className="file-instructions">
                  Upload a clear image (JPG, PNG) or PDF (max 5MB)
                </div>
                {touched.idProof && errors.idProof && (
                  <div className="error-message">{errors.idProof}</div>
                )}
              </div>
              <div className="form-group checkbox-group">
                <input
                  type="checkbox"
                  id="agreeTerms"
                  name="agreeTerms"
                  checked={values.agreeTerms}
                  onChange={handleChange}
                  className={
                    touched.agreeTerms && errors.agreeTerms ? 'error' : ''
                  }
                  required
                />
                <label htmlFor="agreeTerms">
                  I agree to the <Link to="/terms">Terms of Service</Link> and{' '}
                  <Link to="/privacy">Privacy Policy</Link>
                </label>
                {touched.agreeTerms && errors.agreeTerms && (
                  <div className="error-message">{errors.agreeTerms}</div>
                )}
              </div>
              <button
                type="submit"
                className="btn btn-primary btn-full"
                // Disable button if loading, has errors, or required fields are empty (basic check)
                disabled={
                  isLoading ||
                  Object.keys(errors).some((key) => errors[key]) ||
                  !values.name ||
                  !values.email ||
                  !values.phone ||
                  !values.password ||
                  !values.idProof ||
                  !values.agreeTerms
                }
                aria-busy={isLoading}
              >
                {isLoading ? 'Registering...' : 'Register'}
              </button>
            </form>
            <div className="auth-footer">
              <p>
                Already have an account?{' '}
                <Link to="/login" className="auth-link">
                  Sign In
                </Link>
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Register;
