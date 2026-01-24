import axios from 'axios';
import { useEffect, useRef, useState } from 'react';
import PhoneInput from 'react-phone-number-input';
import 'react-phone-number-input/style.css';
import { useNavigate, useParams } from 'react-router-dom';
import FacebookLogin from '../../components/auth/FacebookLogin';
import GoogleLogin from '../../components/auth/GoogleLogin';
import { useAuth } from '../../context/client/AuthContext';
import '../../styles/pages/SignupGlobal.css';
import {
  CLIENT_REGISTRATION_VALIDATION_RULES,
  validateForm,
} from '../../utils/validation';

const API_BASE_URL =
  process.env.REACT_APP_API_BASE_URL || 'http://localhost:5001';

// Global variable to store error message
let globalError = '';

const LawIcon = () => (
  <div style={{ textAlign: 'center', marginBottom: 16 }}>
    <div style={{ fontSize: '2rem', marginBottom: 8 }}>⚖️</div>
  </div>
);

const SignupClient = ({ googlePrefill }) => {
  const { signup, isAuthenticated, currentUser, refreshAuth, facebookLogin } =
    useAuth();
  const navigate = useNavigate();
  const { accountType } = useParams(); // Get the role from the URL
  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    phone: '',
    password: '',
    confirmPassword: '',
  });
  const [errors, setErrors] = useState({});
  const [generalError, setGeneralError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [idProofFile, setIdProofFile] = useState(null);
  const errorRef = useRef('');
  const [forceUpdate, setForceUpdate] = useState(0);
  const [isFacebookLoading, setIsFacebookLoading] = useState(false);
  const [isGoogleLoading, setIsGoogleLoading] = useState(false);

  // Phone Number Verification
  // Email Verification
  const [emailVerificationStep, setEmailVerificationStep] = useState('input'); // 'input', 'otp', 'verified'
  const [emailOtp, setEmailOtp] = useState('');
  const [isSendingEmailOtp, setIsSendingEmailOtp] = useState(false);
  const [isVerifyingEmailOtp, setIsVerifyingEmailOtp] = useState(false);
  const [emailVerificationError, setEmailVerificationError] = useState('');
  const [emailVerificationInfo, setEmailVerificationInfo] = useState('');

  const sendEmailOtp = async () => {
    if (!formData.email) {
      setErrors((prev) => ({ ...prev, email: 'Email is required' }));
      return;
    }
    setIsSendingEmailOtp(true);
    setEmailVerificationError('');
    setEmailVerificationInfo('');
    try {
      const res = await axios.post(`${API_BASE_URL}/api/auth/send-email-otp`, {
        email: formData.email.toLowerCase().trim(),
      });
      setEmailVerificationStep('otp');
      setEmailVerificationInfo(
        res?.data?.message || 'OTP has been sent to your email'
      );
    } catch (error) {
      setEmailVerificationError(
        error.response?.data?.message || 'Failed to send verification code'
      );
    } finally {
      setIsSendingEmailOtp(false);
    }
  };

  const verifyEmailOtp = async () => {
    if (!emailOtp) {
      setEmailVerificationError('Verification code is required');
      return;
    }
    setIsVerifyingEmailOtp(true);
    setEmailVerificationError('');
    try {
      await axios.post(`${API_BASE_URL}/api/auth/verify-email-otp`, {
        email: formData.email.toLowerCase().trim(),
        otp: emailOtp,
      });
      setEmailVerificationStep('verified');
    } catch (error) {
      setEmailVerificationError(
        error.response?.data?.message || 'Invalid verification code'
      );
    } finally {
      setIsVerifyingEmailOtp(false);
    }
  };
  const [verificationStep, setVerificationStep] = useState('input'); // 'input', 'verify', 'verified'
  const [verificationCode, setVerificationCode] = useState('');
  const [isSendingCode, setIsSendingCode] = useState(false);
  const [isVerifying, setIsVerifying] = useState(false);
  const [verificationError, setVerificationError] = useState('');

  const handlePhoneChange = (value) => {
    setFormData((prev) => ({
      ...prev,
      phone: value,
    }));
    setErrors((prev) => ({
      ...prev,
      phone: '',
    }));
  };

  const sendVerificationCode = async () => {
    if (!formData.phone) {
      setErrors((prev) => ({ ...prev, phone: 'Phone number is required' }));
      return;
    }

    setIsSendingCode(true);
    setVerificationError('');

    try {
      await axios.post('/api/phone/send-verification-code', {
        phoneNumber: formData.phone,
      });
      setVerificationStep('verify');
    } catch (error) {
      setVerificationError(
        error.response?.data?.error || 'Failed to send verification code'
      );
    } finally {
      setIsSendingCode(false);
    }
  };

  const verifyPhoneNumber = async () => {
    if (!verificationCode) {
      setVerificationError('Verification code is required');
      return;
    }

    setIsVerifying(true);
    setVerificationError('');

    try {
      await axios.post('/api/phone/verify-code', {
        phoneNumber: formData.phone,
        code: verificationCode,
      });
      setVerificationStep('verified');
    } catch (error) {
      setVerificationError(
        error.response?.data?.error || 'Invalid verification code'
      );
    } finally {
      setIsVerifying(false);
    }
  };

  const resendVerificationCode = async () => {
    setIsSendingCode(true);
    setVerificationError('');

    try {
      await axios.post('/api/phone/send-verification-code', {
        phoneNumber: formData.phone,
      });
      setVerificationError('New code sent successfully');
    } catch (error) {
      setVerificationError(
        error.response?.data?.error || 'Failed to resend verification code'
      );
    } finally {
      setIsSendingCode(false);
    }
  };

  // Remove pendingRedirect

  // Watch for Google prefill data
  useEffect(() => {
    if (googlePrefill) {
      setFormData((prev) => ({
        ...prev,
        fullName: googlePrefill.fullName || prev.fullName,
        email: googlePrefill.email || prev.email,
      }));
    }
  }, [googlePrefill]);

  useEffect(() => {
    if (isAuthenticated && currentUser?.role === 'client') {
      navigate('/dashboard');
    }
  }, [isAuthenticated, currentUser, navigate]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));

    // Clear error for this specific field when user starts typing
    if (errors[name]) {
      setErrors((prev) => {
        const newErrors = { ...prev };
        delete newErrors[name];
        return newErrors;
      });
    }

    // Real-time validation for certain fields
    if (
      name === 'email' ||
      name === 'phone' ||
      name === 'password' ||
      name === 'confirmPassword'
    ) {
      const fieldErrors = validateForm(
        { ...formData, [name]: value },
        { [name]: CLIENT_REGISTRATION_VALIDATION_RULES[name] }
      );
      if (fieldErrors[name]) {
        setErrors((prev) => ({
          ...prev,
          [name]: fieldErrors[name],
        }));
      } else {
        setErrors((prev) => {
          const newErrors = { ...prev };
          delete newErrors[name];
          return newErrors;
        });
      }
    }
  };

  const handleBlur = (e) => {
    const { name } = e.target;
    // Pass full formData so confirmPassword validation works correctly
    const fieldErrors = validateForm(formData, {
      [name]: CLIENT_REGISTRATION_VALIDATION_RULES[name],
    });
    if (fieldErrors[name]) {
      setErrors((prev) => ({
        ...prev,
        [name]: fieldErrors[name],
      }));
    } else {
      // Clear error if field is valid
      setErrors((prev) => {
        const newErrors = { ...prev };
        delete newErrors[name];
        return newErrors;
      });
    }
  };

  const handleFileChange = (e) => {
    setIdProofFile(e.target.files[0]);
  };

  const handleSubmit = async (e) => {
    if (e && e.preventDefault) e.preventDefault();
    setIsSubmitting(true);
    // Fetch CSRF token directly before signup using absolute backend URL
    try {
      await fetch('http://localhost:5001/api/csrf-token', {
        credentials: 'include',
      });
    } catch (err) {
      console.error('Failed to fetch CSRF token:', err);
    }

    // Clear only field-specific errors, not general errors
    setErrors((prev) => {
      const newErrors = { ...prev };
      // Remove field-specific errors but keep general error
      Object.keys(newErrors).forEach((key) => {
        if (key !== 'general') {
          delete newErrors[key];
        }
      });
      return newErrors;
    });

    try {
      // Client-side validation
      const validationErrors = validateForm(
        formData,
        CLIENT_REGISTRATION_VALIDATION_RULES
      );
      if (Object.keys(validationErrors).length > 0) {
        setErrors((prev) => ({ ...prev, ...validationErrors }));
        setIsSubmitting(false);
        return;
      }

      const payload = { ...formData };
      delete payload.fullName;
      payload.name = formData.fullName.trim();

      // Use FormData for file upload
      const formPayload = new FormData();
      Object.entries(payload).forEach(([key, value]) => {
        formPayload.append(key, value);
      });
      if (idProofFile) {
        formPayload.append('idProof', idProofFile);
      }

      await signup(formPayload); // signup will update AuthContext
      await refreshAuth(); // ensure context is updated by verifying token
      setSuccess(true);
    } catch (error) {
      // Handle different types of errors
      let errorMessage = 'Registration failed. Please try again.';

      // Check multiple possible error message locations
      const errorMsg =
        error.message ||
        error.response?.data?.message ||
        error.data?.message ||
        error.originalError?.response?.data?.message ||
        error.response?.data?.error ||
        error.response?.data?.msg ||
        '';

      if (errorMsg) {
        // Check for various duplicate email error patterns
        if (
          errorMsg.toLowerCase().includes('duplicate') ||
          errorMsg.toLowerCase().includes('already exists') ||
          errorMsg.toLowerCase().includes('email already') ||
          errorMsg.toLowerCase().includes('email already registered') ||
          errorMsg.toLowerCase().includes('e11000') ||
          errorMsg.toLowerCase().includes('unique constraint') ||
          errorMsg.toLowerCase().includes('email is already')
        ) {
          errorMessage =
            'An account with this email already exists. Please sign in or use a different email.';
        } else if (errorMsg.toLowerCase().includes('validation')) {
          errorMessage = 'Please check your information and try again.';
        } else if (
          errorMsg.toLowerCase().includes('network') ||
          errorMsg.toLowerCase().includes('connection')
        ) {
          errorMessage =
            'Network error. Please check your connection and try again.';
        } else {
          errorMessage = errorMsg;
        }
      }

      // Store error in global variable for immediate access
      globalError = errorMessage;

      // Set ref and state for consistency
      errorRef.current = errorMessage;
      setGeneralError(errorMessage);
      setForceUpdate((prev) => prev + 1);

      // Create error element and append it to the form immediately
      const errorDiv = document.createElement('div');
      errorDiv.className = 'signup-error-main';
      errorDiv.style.cssText = `
        text-align: center;
        margin-bottom: 16px;
        padding: 12px;
        background-color: #fef2f2;
        border: 1px solid #fecaca;
        border-radius: 8px;
        color: #dc2626;
        font-size: 14px;
        font-weight: bold;
      `;
      errorDiv.textContent = errorMessage;

      // Find the form and insert the error at the top
      const form = document.querySelector('.signup-form-main');
      if (form) {
        form.insertBefore(errorDiv, form.firstChild);
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  // Add Google OAuth handler
  const handleGoogleSuccess = async (credentialResponse) => {
    try {
      // Optionally show loading state here
      const response = await fetch('http://localhost:5001/api/auth/google', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({
          token: credentialResponse.credential,
          accountType: accountType || 'client', // fallback to client if not present
        }),
      });
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Google authentication failed');
      }
      const data = await response.json();
      // Store authentication data (if you use context, call setUserData)
      localStorage.setItem('token', data.token);
      localStorage.setItem('userData', JSON.stringify(data.user));
      // Redirect based on role
      const role = data.user?.role;
      if (role === 'client') {
        navigate('/dashboard', { replace: true });
      } else if (role === 'lawyer' || role === 'attorney') {
        navigate('/attorney-dashboard', { replace: true });
      } else if (role === 'employee') {
        navigate('/employee-dashboard', { replace: true });
      } else {
        navigate('/', { replace: true });
      }
    } catch (error) {
      alert(error.message || 'Google authentication failed. Please try again.');
    }
  };

  const handleGoogleError = (error) => {
    console.error('Google authentication error:', error);
    setGeneralError('Google authentication failed. Please try again.');
  };

  const handleFacebookSuccess = async (facebookData) => {
    setIsFacebookLoading(true);
    try {
      console.log('🔍 Facebook OAuth signup success:', facebookData);

      // Add role information for client signup
      const facebookDataWithRole = {
        ...facebookData,
        role: 'client',
      };

      const user = await facebookLogin(facebookDataWithRole);

      console.log('🔍 Signup successful, user data:', user);
      console.log('🔍 User role:', user.role);

      // Redirect to dashboard
      navigate('/dashboard');
    } catch (error) {
      console.error('🔍 Facebook signup error:', error);
      setGeneralError(
        error.message || 'Facebook signup failed. Please try again.'
      );
    } finally {
      setIsFacebookLoading(false);
    }
  };

  const handleFacebookError = (error) => {
    console.error('🔍 Facebook signup error:', error);
    setGeneralError(error || 'Facebook signup failed. Please try again.');
    setIsFacebookLoading(false);
  };

  return (
    <div>
      <LawIcon />
      <h2
        className="signup-heading"
        style={{ textAlign: 'center', marginBottom: 4 }}
      >
        Client Registration
      </h2>
      <p
        className="signup-desc"
        style={{
          textAlign: 'center',
          marginBottom: 24,
          color: '#3b4252',
          fontWeight: 500,
        }}
      >
        Register as a client to securely access legal services and manage your
        cases with confidence.
      </p>

      <form onSubmit={handleSubmit} className="signup-form-main">
        {/* General Error Display */}
        {(globalError || errorRef.current || generalError) && (
          <div
            className="signup-error-main"
            style={{
              textAlign: 'center',
              marginBottom: 16,
              padding: '12px',
              backgroundColor: '#fef2f2',
              border: '1px solid #fecaca',
              borderRadius: '8px',
              color: '#dc2626',
              fontSize: '14px',
              fontWeight: 'bold',
            }}
          >
            {globalError || errorRef.current || generalError}
          </div>
        )}

        <label className="signup-label-main">Full Name</label>
        <input
          className={`signup-input-main ${errors.fullName ? 'signup-input-error' : ''}`}
          type="text"
          name="fullName"
          value={formData.fullName}
          onChange={handleInputChange}
          onBlur={handleBlur}
          required
          placeholder="e.g. John Doe"
        />
        {errors.fullName && (
          <div
            className="signup-error-main"
            style={{
              color: '#dc2626',
              fontSize: '13px',
              marginTop: '4px',
              fontWeight: '500',
            }}
          >
            {errors.fullName}
          </div>
        )}

        <label className="signup-label-main">Email</label>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <input
            className={`signup-input-main ${errors.email ? 'signup-input-error' : ''}`}
            type="email"
            name="email"
            value={formData.email}
            onChange={handleInputChange}
            onBlur={handleBlur}
            required
            placeholder="you@email.com"
            style={{ flex: 1 }}
            disabled={emailVerificationStep === 'verified'}
          />
          {emailVerificationStep !== 'verified' && (
            <button
              type="button"
              onClick={sendEmailOtp}
              disabled={!formData.email || isSendingEmailOtp}
              className="verification-button"
              style={{
                padding: '6px 12px',
                backgroundColor: '#4f46e5',
                color: 'white',
                border: 'none',
                borderRadius: '4px',
                cursor: 'pointer',
                fontSize: 13,
              }}
            >
              {isSendingEmailOtp ? 'Sending...' : 'Verify Email'}
            </button>
          )}
        </div>
        {errors.email && (
          <div
            className="signup-error-main"
            style={{
              color: '#dc2626',
              fontSize: '13px',
              marginTop: '4px',
              fontWeight: '500',
            }}
          >
            {errors.email}
          </div>
        )}
        {!!emailVerificationInfo && (
          <div
            style={{
              color: '#16a34a',
              fontSize: '13px',
              marginTop: '4px',
              fontWeight: 500,
            }}
          >
            {emailVerificationInfo}
          </div>
        )}
        {emailVerificationStep === 'otp' && (
          <div style={{ marginTop: 8 }}>
            <input
              type="text"
              placeholder="Enter verification code"
              value={emailOtp}
              onChange={(e) => setEmailOtp(e.target.value)}
              className="signup-input-main"
              style={{ marginBottom: '8px' }}
            />
            <button
              type="button"
              onClick={verifyEmailOtp}
              disabled={!emailOtp || isVerifyingEmailOtp}
              className="verification-button"
              style={{
                padding: '6px 12px',
                backgroundColor: '#4f46e5',
                color: 'white',
                border: 'none',
                borderRadius: '4px',
                cursor: 'pointer',
                fontSize: 13,
              }}
            >
              {isVerifyingEmailOtp ? 'Verifying...' : 'Verify Code'}
            </button>
          </div>
        )}
        {emailVerificationStep === 'verified' && (
          <div
            style={{
              color: '#10b981',
              marginTop: '8px',
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
            }}
          >
            <svg
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path
                d="M9 16.17L4.83 12L3.41 13.41L9 19L21 7L19.59 5.59L9 16.17Z"
                fill="currentColor"
              />
            </svg>
            Email verified
          </div>
        )}
        {emailVerificationError && (
          <div
            className="signup-error-main"
            style={{
              color: '#dc2626',
              fontSize: '13px',
              marginTop: '4px',
              fontWeight: '500',
            }}
          >
            {emailVerificationError}
          </div>
        )}

        <label className="signup-label-main">Phone</label>
        {verificationStep === 'input' && (
          <>
            <PhoneInput
              international
              defaultCountry="US"
              placeholder="+1 555 123 4567"
              value={formData.phone}
              onChange={handlePhoneChange}
              className={`signup-input-main ${errors.phone ? 'signup-input-error' : ''}`}
              onBlur={() => {
                if (!formData.phone) {
                  setErrors((prev) => ({
                    ...prev,
                    phone: 'Phone number is required',
                  }));
                }
              }}
            />
            {errors.phone && (
              <div
                className="signup-error-main"
                style={{
                  color: '#dc2626',
                  fontSize: '13px',
                  marginTop: '4px',
                  fontWeight: '500',
                }}
              >
                {errors.phone}
              </div>
            )}
            <button
              type="button"
              onClick={sendVerificationCode}
              disabled={!formData.phone || isSendingCode}
              className="verification-button"
              style={{
                marginTop: '10px',
                padding: '8px 16px',
                backgroundColor: '#4f46e5',
                color: 'white',
                border: 'none',
                borderRadius: '4px',
                cursor: 'pointer',
              }}
            >
              {isSendingCode ? 'Sending...' : 'Send Verification Code'}
            </button>
          </>
        )}

        {verificationStep === 'verify' && (
          <>
            <div style={{ marginBottom: '10px' }}>
              Verification code sent to {formData.phone}
            </div>
            <input
              type="text"
              placeholder="Enter verification code"
              value={verificationCode}
              onChange={(e) => setVerificationCode(e.target.value)}
              className="signup-input-main"
              style={{ marginBottom: '10px' }}
            />
            <div style={{ display: 'flex', gap: '10px' }}>
              <button
                type="button"
                onClick={verifyPhoneNumber}
                disabled={!verificationCode || isVerifying}
                className="verification-button"
                style={{
                  padding: '8px 16px',
                  backgroundColor: '#4f46e5',
                  color: 'white',
                  border: 'none',
                  borderRadius: '4px',
                  cursor: 'pointer',
                }}
              >
                {isVerifying ? 'Verifying...' : 'Verify Code'}
              </button>
              <button
                type="button"
                onClick={resendVerificationCode}
                disabled={isSendingCode}
                className="verification-button"
                style={{
                  padding: '8px 16px',
                  backgroundColor: '#6366f1',
                  color: 'white',
                  border: 'none',
                  borderRadius: '4px',
                  cursor: 'pointer',
                }}
              >
                Resend Code
              </button>
            </div>
          </>
        )}

        {verificationStep === 'verified' && (
          <div
            style={{
              color: '#10b981',
              marginTop: '10px',
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
            }}
          >
            <svg
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path
                d="M9 16.17L4.83 12L3.41 13.41L9 19L21 7L19.59 5.59L9 16.17Z"
                fill="currentColor"
              />
            </svg>
            Phone number verified
          </div>
        )}

        {verificationError && (
          <div
            className="signup-error-main"
            style={{
              color: '#dc2626',
              fontSize: '13px',
              marginTop: '4px',
              fontWeight: '500',
            }}
          >
            {verificationError}
          </div>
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
            onClick={() => setShowPassword(!showPassword)}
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
          <div
            className="signup-error-main"
            style={{
              color: '#dc2626',
              fontSize: '13px',
              marginTop: '4px',
              fontWeight: '500',
            }}
          >
            {errors.password}
          </div>
        )}

        <label className="signup-label-main">Confirm Password</label>
        <div style={{ position: 'relative' }}>
          <input
            className={`signup-input-main ${errors.confirmPassword ? 'signup-input-error' : ''}`}
            type={showConfirmPassword ? 'text' : 'password'}
            name="confirmPassword"
            value={formData.confirmPassword}
            onChange={handleInputChange}
            onBlur={handleBlur}
            required
            placeholder="Confirm Password"
            style={{ paddingRight: 80 }}
          />
          <button
            type="button"
            onClick={() => setShowConfirmPassword(!showConfirmPassword)}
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
            {showConfirmPassword ? 'Hide' : 'Show'}
          </button>
        </div>
        {errors.confirmPassword && (
          <div
            className="signup-error-main"
            style={{
              color: '#dc2626',
              fontSize: '13px',
              marginTop: '4px',
              fontWeight: '500',
            }}
          >
            {errors.confirmPassword}
          </div>
        )}

        <label className="signup-label-main">ID Proof</label>
        <input
          type="file"
          name="idProof"
          accept="image/*,application/pdf"
          onChange={handleFileChange}
        />

        <button
          type="submit"
          className="btn btn-primary btn-large"
          disabled={isSubmitting}
        >
          {isSubmitting ? 'Creating Account...' : 'Sign Up'}
        </button>
      </form>

      {/* Social Login Buttons - Below the form */}
      <div style={{ textAlign: 'center', marginTop: 24 }}>
        <div style={{ color: '#64748b', fontSize: '14px', marginBottom: 16 }}>
          or continue with
        </div>

        {/* Google OAuth Button */}
        <div style={{ marginBottom: 12 }}>
          <GoogleLogin
            onSuccess={handleGoogleSuccess}
            onError={handleGoogleError}
            isLoading={isGoogleLoading}
            setIsLoading={setIsGoogleLoading}
          />
        </div>

        {/* Facebook OAuth Button */}
        <div style={{ marginBottom: 16 }}>
          <FacebookLogin
            onSuccess={handleFacebookSuccess}
            onError={handleFacebookError}
            isLoading={isFacebookLoading}
            setIsLoading={setIsFacebookLoading}
          />
        </div>
      </div>

      {success && (
        <div
          className="signup-success-main"
          style={{
            textAlign: 'center',
            marginTop: 16,
            padding: '12px',
            backgroundColor: '#f0fdf4',
            border: '1px solid #bbf7d0',
            borderRadius: '8px',
            color: '#166534',
            fontSize: '14px',
          }}
        >
          ✅ Signup successful! Redirecting to dashboard...
        </div>
      )}
    </div>
  );
};

export default SignupClient;
