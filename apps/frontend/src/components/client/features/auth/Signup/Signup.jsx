import React, { useCallback, useState } from 'react';
import { FaEnvelope, FaIdCard, FaLock, FaPhone, FaUser } from 'react-icons/fa';
import { Link, useNavigate } from 'react-router-dom';
import AU_Logo from '../../../../assets/images/AU-Logo.png';
import { useAuth } from '../../../../context/AuthContext';
import './signup.css';

const SignUp = () => {
  const navigate = useNavigate();
  const { signup, loading, error: authError } = useAuth();
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    password: '',
    idProof: null,
    agreeTerms: false,
  });
  const [errors, setErrors] = useState({});
  const [submitError, setSubmitError] = useState('');
  const [filePreview, setFilePreview] = useState(null);
  const [touched, setTouched] = useState({});
  const [generalError, setGeneralError] = useState('');

  const validate = useCallback((data) => {
    const newErrors = {};

    // Use data parameter for validation
    const formDataToValidate = data || formData;

    // Validate fullName
    if (!formDataToValidate.name.trim()) {
      newErrors.name = 'Full name is required';
    } else if (formDataToValidate.name.trim().length < 2) {
      newErrors.name = 'Name must be at least 2 characters long';
    }

    // Validate email
    if (!formDataToValidate.email.trim()) {
      newErrors.email = 'Email is required';
    } else if (
      !/^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i.test(formDataToValidate.email)
    ) {
      newErrors.email = 'Invalid email address';
    }

    // Validate phone
    if (!formDataToValidate.phone.trim()) {
      newErrors.phone = 'Phone number is required';
    } else if (
      !/^\d{10}$/i.test(formDataToValidate.phone.replace(/[^0-9]/g, ''))
    ) {
      newErrors.phone = 'Phone number must be 10 digits';
    }

    // Validate password
    if (!formDataToValidate.password) {
      newErrors.password = 'Password is required';
    } else if (formDataToValidate.password.length < 8) {
      newErrors.password = 'Password must be at least 8 characters';
    } else if (
      !/(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/.test(formDataToValidate.password)
    ) {
      newErrors.password =
        'Password must contain at least one uppercase letter, one lowercase letter, and one number';
    }

    // Validate idProof
    if (!formDataToValidate.idProof) {
      newErrors.idProof = 'ID proof is required';
    } else if (formDataToValidate.idProof.size > 5 * 1024 * 1024) {
      newErrors.idProof = 'File size must be less than 5MB';
    } else if (
      !['image/jpeg', 'image/png', 'application/pdf'].includes(
        formDataToValidate.idProof.type
      )
    ) {
      newErrors.idProof = 'Only JPEG, PNG and PDF files are allowed';
    }

    // Validate terms agreement
    if (!formDataToValidate.agreeTerms) {
      newErrors.agreeTerms = 'You must agree to the terms and conditions';
    } else {
      delete newErrors.agreeTerms; // Clear error if terms are agreed
    }

    return newErrors;
  }, []);

  const handleChange = useCallback(
    (e) => {
      const { name, value, type, checked, files } = e.target;

      let newValue = type === 'checkbox' ? checked : value;
      let newFile = null;

      if (type === 'file' && files[0]) {
        newFile = files[0];
        newValue = newFile;

        // Create preview for image files
        if (newFile.type.startsWith('image/')) {
          const reader = new FileReader();
          reader.onloadend = () => {
            setFilePreview(reader.result);
          };
          reader.readAsDataURL(newFile);
        } else {
          setFilePreview(null);
        }
      }

      setFormData((prev) => {
        const updatedFormData = {
          ...prev,
          [name]: newValue,
        };

        // Perform inline validation for password field if it changes
        if (name === 'password') {
          setErrors((prevErrors) => {
            const updatedErrors = { ...prevErrors };
            const currentPassword = updatedFormData.password;

            if (!currentPassword) {
              updatedErrors.password = 'Password is required';
            } else if (currentPassword.length < 8) {
              updatedErrors.password = 'Password must be at least 8 characters';
            } else if (
              !/(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/.test(currentPassword)
            ) {
              updatedErrors.password =
                'Password must contain at least one uppercase letter, one lowercase letter, and one number';
            } else {
              delete updatedErrors.password;
            }
            // Clear error when field is being edited if it now passes
            if (!updatedErrors[name] && prevErrors[name]) {
              delete updatedErrors[name];
            }
            return updatedErrors;
          });
        }
        // Clear other errors when field is being edited
        else if (errors[name]) {
          setErrors((prev) => ({ ...prev, [name]: '' }));
        }

        return updatedFormData;
      });
    },
    [errors] // formData is no longer needed here as we use updatedFormData
  );

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitError('');

    const validationErrors = validate(formData);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    try {
      // Prepare FormData for file upload
      const data = new FormData();
      data.append('name', formData.name.trim());
      data.append('email', formData.email.trim());
      data.append('phone', formData.phone.trim());
      data.append('password', formData.password);
      data.append('idProof', formData.idProof);
      data.append('agreeTerms', formData.agreeTerms ? 'true' : 'false');
      await signup(data);
      console.log('Signed up successfully:', user);
      navigate('/dashboard');
    } catch (error) {
      setGeneralError(error.message || 'Registration failed.');
    }
  };

  return (
    <div className="signup-container">
      <div className="signup-content">
        <div
          className="signup-brand"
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
          <span
            style={{
              fontFamily: 'Cormorant Garamond, serif',
              fontWeight: 700,
              fontSize: '2rem',
              color: '#1a365d',
              letterSpacing: '-0.5px',
            }}
          >
            AdvocateUs
          </span>
        </div>

        <div className="signup-header">
          <h1>Create Your Account</h1>
          <p>Join our legal platform to connect with professional lawyers</p>
        </div>

        <form onSubmit={handleSubmit} className="signup-form">
          {(submitError || authError) && (
            <div className="error-message global-error">
              {submitError || authError}
            </div>
          )}

          {generalError && (
            <div className="error-message general" role="alert">
              {generalError}
            </div>
          )}

          <div className="form-group">
            <span className="input-icon">
              <FaUser />
            </span>
            <input
              type="text"
              id="name"
              name="name"
              value={formData.name}
              onChange={handleChange}
              placeholder="John Doe"
              className={errors.name ? 'error' : ''}
              aria-invalid={!!errors.name}
              aria-describedby={errors.name ? 'name-error' : undefined}
              autoComplete="name"
            />
            {errors.name && (
              <div className="error-message" id="name-error" role="alert">
                {errors.name}
              </div>
            )}
          </div>

          <div className="form-group">
            <span className="input-icon">
              <FaEnvelope />
            </span>
            <input
              type="email"
              id="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              placeholder="your@email.com"
              className={errors.email ? 'error' : ''}
              aria-invalid={!!errors.email}
              aria-describedby={errors.email ? 'email-error' : undefined}
              autoComplete="email"
            />
            {touched.email && errors.email && (
              <div className="error-message">{errors.email}</div>
            )}
          </div>

          <div className="form-group">
            <span className="input-icon">
              <FaPhone />
            </span>
            <input
              type="tel"
              id="phone"
              name="phone"
              value={formData.phone}
              onChange={handleChange}
              placeholder="9876543210"
              className={errors.phone ? 'error' : ''}
              aria-invalid={!!errors.phone}
              aria-describedby={errors.phone ? 'phone-error' : undefined}
              autoComplete="tel"
            />
            {errors.phone && (
              <div className="error-message" id="phone-error" role="alert">
                {errors.phone}
              </div>
            )}
          </div>

          <div className="form-group">
            <span className="input-icon">
              <FaLock />
            </span>
            <input
              type="password"
              id="password"
              name="password"
              value={formData.password}
              onChange={handleChange}
              placeholder="Enter password"
              className={errors.password ? 'error' : ''}
              aria-invalid={!!errors.password}
              aria-describedby={errors.password ? 'password-error' : undefined}
              autoComplete="new-password"
            />
            {errors.password && (
              <div className="error-message" id="password-error" role="alert">
                {errors.password}
              </div>
            )}
          </div>

          <div className="form-group">
            <label htmlFor="idProof" className="file-label">
              <FaIdCard className="file-icon" />
              ID Proof (Aadhar, PAN, etc.)
            </label>
            <input
              type="file"
              id="idProof"
              name="idProof"
              onChange={handleChange}
              accept=".pdf,.jpg,.jpeg,.png"
              className={errors.idProof ? 'error' : ''}
              aria-invalid={!!errors.idProof}
              aria-describedby={errors.idProof ? 'id-proof-error' : undefined}
            />
            {filePreview && (
              <div className="file-preview">
                <img src={filePreview} alt="ID Proof Preview" />
              </div>
            )}
            <div className="file-instructions">
              Upload a clear image (JPG, PNG) or PDF (max 5MB)
            </div>
            {errors.idProof && (
              <div className="error-message" id="id-proof-error" role="alert">
                {errors.idProof}
              </div>
            )}
          </div>

          <div className="form-group checkbox-group">
            <input
              type="checkbox"
              id="agreeTerms"
              name="agreeTerms"
              checked={formData.agreeTerms}
              onChange={handleChange}
              className={errors.agreeTerms ? 'error' : ''}
              aria-invalid={!!errors.agreeTerms}
              aria-describedby={errors.agreeTerms ? 'terms-error' : undefined}
            />
            <label htmlFor="agreeTerms">
              I agree to the <Link to="/terms">Terms of Service</Link> and{' '}
              <Link to="/privacy">Privacy Policy</Link>
            </label>
            {errors.agreeTerms && (
              <div className="error-message" id="terms-error" role="alert">
                {errors.agreeTerms}
              </div>
            )}
          </div>

          <button
            type="submit"
            className={`btn btn-primary btn-full ${loading ? 'loading' : ''}`}
            disabled={loading}
            aria-busy={loading}
          >
            {loading ? (
              <>
                <span className="spinner"></span>
                Creating your account...
              </>
            ) : (
              'Create Account'
            )}
          </button>
        </form>

        <div className="signup-footer">
          <p>
            Already have an account? <Link to="/login">Sign In</Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default SignUp;
