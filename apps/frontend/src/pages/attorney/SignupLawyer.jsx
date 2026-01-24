import React, { useEffect, useRef, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useAuth } from '../../context/client/AuthContext';
import ProgressBarComponent from '../../components/common/ProgressBar';
import '../../styles/pages/SignupGlobal.css';
import {
  LAWYER_REGISTRATION_VALIDATION_RULES,
  LAWYER_STEP2_VALIDATION_RULES,
  validateForm,
} from '../../utils/validation';
import SignupLawyerStep1 from './SignupLawyerStep1';
import SignupLawyerStep2 from './SignupLawyerStep2';

// Global variable to store error message
let globalError = '';

// Progress bar steps configuration
const LAWYER_STEPS = ['Basic Information', 'Professional Details'];

const initialStep1 = {
  fullName: '',
  email: '',
  phone: '',
  password: '',
  confirmPassword: '',
  userType: 'attorney',
  barId: '', // Move barId to step 1
};
const initialStep2 = {
  years: '',
  specialization: '',
  cityState: '',
  barIdFile: null, // Add this for Bar Council ID file
  idProof: null,
};

const SignupLawyer = (props) => {
  const { accountType } = useParams();
  const { signup } = useAuth();
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [formData, setFormData] = useState({
    ...initialStep1,
    ...initialStep2,
  });
  const [errors, setErrors] = useState({});
  const [generalError, setGeneralError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const errorRef = useRef('');
  const [forceUpdate, setForceUpdate] = useState(0);

  // Watch for Google prefill data
  useEffect(() => {
    if (accountType) {
      setFormData((prev) => ({
        ...prev,
        userType: accountType,
      }));
    }
  }, [accountType]);

  // Watch for Google prefill data from props
  useEffect(() => {
    if (
      props.googlePrefill &&
      (props.googlePrefill.fullName || props.googlePrefill.email)
    ) {
      setFormData((prev) => ({
        ...prev,
        fullName: props.googlePrefill.fullName || prev.fullName,
        email: props.googlePrefill.email || prev.email,
      }));
    }
  }, [props.googlePrefill]);

  const handleNext = () => {
    const validationErrors = validateForm(
      formData,
      LAWYER_REGISTRATION_VALIDATION_RULES
    );
    if (Object.keys(validationErrors).length) {
      setErrors(validationErrors);
      return;
    }
    setErrors({});
    setStep(2);
  };

  const handleSubmit = async (e) => {
    if (e && e.preventDefault) e.preventDefault();
    setIsSubmitting(true);

    try {
      // Step-2 validation
      const validationErrors = validateForm(
        formData,
        LAWYER_STEP2_VALIDATION_RULES
      );
      if (Object.keys(validationErrors).length) {
        setErrors(validationErrors);
        return;
      }

      setErrors({});

      // Split fullName into firstName & lastName (fallback to firstName)
      const parts = formData.fullName.trim().split(/\s+/);
      const firstName = parts[0];
      const lastName = parts.length > 1 ? parts.slice(1).join(' ') : parts[0];

      // Build FormData
      const payload = new FormData();
      payload.append('firstName', firstName);
      payload.append('lastName', lastName);
      payload.append('email', formData.email);
      payload.append('password', formData.password);
      payload.append('userType', formData.userType);
      payload.append('contact_phone', formData.phone);
      payload.append('barNumber', formData.barId);
      payload.append('yearsOfExperience', formData.years);
      payload.append('specialties', JSON.stringify([formData.specialization]));

      // Add cityState if present
      if (formData.cityState) {
        payload.append('cityState', formData.cityState);
      }

      // Add both files
      if (formData.barIdFile) {
        payload.append('barIdFile', formData.barIdFile); // Bar Council ID file
      }
      if (formData.idProof) {
        payload.append('idProof', formData.idProof); // Profile picture
      }

      console.log('Submitting payload:', {
        firstName,
        lastName,
        email: formData.email,
        userType: formData.userType,
        contact_phone: formData.phone,
        barNumber: formData.barId,
        yearsOfExperience: formData.years,
        specialties: formData.specialization,
        cityState: formData.cityState,
        hasBarIdFile: !!formData.barIdFile,
        hasIdProof: !!formData.idProof,
      });

      const user = await signup(payload); // get user from signup

      // Redirect based on role
      if (user.role === 'lawyer' || user.role === 'attorney') {
        navigate('/attorney-dashboard');
      } else if (user.role === 'client') {
        navigate('/dashboard');
      } else if (user.role === 'employee') {
        navigate('/employee-dashboard');
      } else if (user.role === 'lawfirm' || user.role === 'firm') {
        navigate('/lawfirm-dashboard');
      } else {
        navigate('/');
      }
      console.log('[SignupLawyer] Registration successful');
    } catch (error) {
      console.error('Registration error:', error);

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
        } else if (
          errorMsg.toLowerCase().includes('bar') ||
          errorMsg.toLowerCase().includes('bar number')
        ) {
          errorMessage = 'Please provide a valid bar number.';
        } else if (
          errorMsg.toLowerCase().includes('phone') ||
          errorMsg.toLowerCase().includes('contact')
        ) {
          errorMessage = 'Please provide a valid phone number.';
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
        // Remove any existing error messages first
        const existingErrors = form.querySelectorAll('.signup-error-main');
        existingErrors.forEach((el) => {
          if (el.parentNode === form) {
            form.removeChild(el);
          }
        });
        form.insertBefore(errorDiv, form.firstChild);
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleGoogleSuccess = async (credentialResponse) => {
    try {
      const response = await fetch('http://localhost:5001/api/auth/google', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({
          token: credentialResponse.credential,
          accountType: accountType || 'lawyer',
        }),
      });
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Google authentication failed');
      }
      const data = await response.json();
      localStorage.setItem('token', data.token);
      localStorage.setItem('userData', JSON.stringify(data.user));
      const role = data.user?.role;
      if (role === 'lawyer' || role === 'attorney') {
        navigate('/attorney-dashboard', { replace: true });
      } else if (role === 'client') {
        navigate('/dashboard', { replace: true });
      } else if (role === 'employee') {
        navigate('/employee-dashboard', { replace: true });
      } else {
        navigate('/', { replace: true });
      }
    } catch (error) {
      alert(error.message || 'Google authentication failed. Please try again.');
    }
  };

  return (
    <div>
      {step === 1 ? (
        <div>
          <ProgressBarComponent
            steps={LAWYER_STEPS}
            currentStep={step}
            title="Lawyer Signup"
            showPercentage={false}
            inline={true}
          />
          <SignupLawyerStep1
            formData={formData}
            setFormData={setFormData}
            errors={errors}
            setErrors={setErrors}
            isSubmitting={isSubmitting}
            showPassword={showPassword}
            setShowPassword={setShowPassword}
            showConfirmPassword={showConfirmPassword}
            setShowConfirmPassword={setShowConfirmPassword}
            onNext={handleNext}
          />
        </div>
      ) : (
        <div>
          <ProgressBarComponent
            steps={LAWYER_STEPS}
            currentStep={step}
            title="Lawyer Signup"
            showPercentage={false}
            inline={true}
          />
          <SignupLawyerStep2
            formData={formData}
            setFormData={setFormData}
            errors={errors}
            setErrors={setErrors}
            isSubmitting={isSubmitting}
            onSubmit={handleSubmit}
            onBack={() => setStep(1)}
          />
        </div>
      )}

      {/* General Error Display */}
      {(globalError || errorRef.current || generalError) && (
        <div
          className="signup-error-main"
          style={{
            textAlign: 'center',
            marginTop: 16,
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
    </div>
  );
};

export default SignupLawyer;
