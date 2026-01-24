import React, { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useAuth } from '../../context/client/AuthContext';
import ProgressBarComponent from '../../components/common/ProgressBar';
import SignupLawFirmStep1 from './SignupLawFirmStep1';
import SignupLawFirmStep2 from './SignupLawFirmStep2';
import SignupLawFirmStep3 from './SignupLawFirmStep3';

const initialStep1 = {
  fullName: '',
  email: '',
  phone: '',
  password: '',
  confirmPassword: '',
  userType: 'firm',
};

const initialStep2 = {
  firmName: '',
  firmAddress: '',
  regNumber: '',
  cityState: '',
  website: '',
};

const initialStep3 = {
  years: '',
  specialization: '',
  barIdFile: null,
  idProof: null,
};

// Progress bar steps configuration
const LAW_FIRM_STEPS = [
  'Basic Information',
  'Firm Details',
  'Professional Info',
];

const SignupLawFirm = (props) => {
  const { accountType } = useParams();
  const { signup } = useAuth();
  const navigate = useNavigate();

  const [step, setStep] = useState(1);
  const [formData, setFormData] = useState({
    // Step 1 fields
    fullName: '',
    email: '',
    phone: '',
    password: '',
    confirmPassword: '',
    userType: 'firm',
    // Step 2 fields
    firmName: '',
    firmAddress: '',
    regNumber: '',
    cityState: '',
    website: '',
    // Step 3 fields
    years: '',
    specialization: '',
    barIdFile: null,
    idProof: null,
  });

  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Step navigation
  const handleNext = () => setStep((s) => s + 1);
  const handleBack = () => setStep((s) => s - 1);

  // Final submit
  const handleFinalSubmit = async () => {
    setIsSubmitting(true);
    setErrors({});
    try {
      const parts = formData.fullName.trim().split(/\s+/);
      const firstName = parts[0];
      const lastName = parts.slice(1).join(' ');

      // Create FormData object
      const formDataToSend = new FormData();

      // Add all form fields to FormData
      Object.keys(formData).forEach((key) => {
        if (key === 'barIdFile' || key === 'idProof') {
          if (formData[key] instanceof File) {
            formDataToSend.append(key, formData[key]);
          }
        } else {
          formDataToSend.append(key, formData[key]);
        }
      });

      // Add split name fields
      formDataToSend.append('firstName', firstName);
      formDataToSend.append('lastName', lastName || '');

      await signup(formDataToSend);
      // If successful, navigate to the next page or show success message
      navigate('/dashboard');
    } catch (error) {
      console.error('Submission error:', error);
      setErrors((prev) => ({
        ...prev,
        general: error.message || 'An error occurred during registration',
      }));
    } finally {
      setIsSubmitting(false); // Make sure to reset isSubmitting state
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
          accountType: accountType || 'lawfirm',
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
      if (role === 'lawfirm' || role === 'firm') {
        navigate('/lawfirm-dashboard', { replace: true });
      } else if (role === 'lawyer' || role === 'attorney') {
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

  console.log('=== PARENT COMPONENT DEBUG ===');
  console.log('Current step:', step);
  console.log('handleFinalSubmit type:', typeof handleFinalSubmit);
  console.log('handleFinalSubmit exists:', !!handleFinalSubmit);
  console.log('handleBack type:', typeof handleBack);
  console.log('formData:', formData);
  console.log('==============================');

  return (
    <div className="auth-page with-progress">
      <ProgressBarComponent
        steps={LAW_FIRM_STEPS}
        currentStep={step}
        title="Law Firm Signup"
        showPercentage={true}
      />
      <div style={{ marginTop: '120px' }}>
        {/* Google OAuth Button */}
        {step === 1 && (
          <SignupLawFirmStep1
            onNext={handleNext}
            formData={formData}
            setFormData={setFormData}
            errors={errors}
            setErrors={setErrors}
            isSubmitting={isSubmitting}
            setIsSubmitting={setIsSubmitting}
          />
        )}
        {step === 2 && (
          <SignupLawFirmStep2
            onNext={handleNext}
            onBack={handleBack}
            formData={formData} // ← Changed
            setFormData={setFormData} // ← Changed
            errors={errors}
            setErrors={setErrors}
            isSubmitting={isSubmitting}
          />
        )}
        {step === 3 && (
          <SignupLawFirmStep3
            onBack={handleBack}
            onSubmit={handleFinalSubmit}
            formData={formData} // ← Changed
            setFormData={setFormData} // ← Changed
            errors={errors}
            setErrors={setErrors}
            isSubmitting={isSubmitting}
          />
        )}
        {errors.general && (
          <div
            className="signup-error-main"
            style={{ textAlign: 'center', marginBottom: 12 }}
          >
            {errors.general}
          </div>
        )}
      </div>
    </div>
  );
};

export default SignupLawFirm;
