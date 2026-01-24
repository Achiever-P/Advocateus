// src/pages/SignupPage.jsx
import { GoogleLogin } from '@react-oauth/google';
import React, { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';

import SignupLawFirmStep1 from './admin/SignupLawFirmStep1';
import SignupLawFirmStep2 from './admin/SignupLawFirmStep2';
import SignupLawFirmStep3 from './admin/SignupLawFirmStep3';
import SignupLawyer from './attorney/SignupLawyer';
import SignupClient from './client/SignupClient';
import FacebookLogin from '../components/auth/FacebookLogin';
import { useAuth } from '../context/client/AuthContext'; // Import AuthContext
import ProgressBarComponent from '../components/common/ProgressBar';

import '../styles/pages/SignupGlobal.css';

const SignupPage = () => {
  const { accountType } = useParams();
  const navigate = useNavigate();
  const { signup } = useAuth();

  const [isGoogleLoading, setIsGoogleLoading] = useState(false);
  const [isFacebookLoading, setIsFacebookLoading] = useState(false);
  const [lawyerStep, setLawyerStep] = useState(1);
  const [lawFirmStep, setLawFirmStep] = useState(1);

  // Progress bar steps for law firm (admin) flow
  const LAW_FIRM_STEPS = [
    'Basic Information',
    'Firm Details',
    'Professional Info',
  ];

  // Updated lawFirmData state with all required fields
  const [lawFirmData, setLawFirmData] = useState({
    fullName: '',
    email: '',
    phone: '',
    password: '',
    confirmPassword: '',
    userType: 'firm',
    firmName: '',
    firmAddress: '',
    regNumber: '',
    cityState: '',
    website: '',
    barId: '',
    years: '',
    specialization: '',
    idProof: null,
    barIdFile: null, // Added barIdFile field
  });

  const [clientGooglePrefill, setClientGooglePrefill] = useState(null);
  const [lawyerGooglePrefill, setLawyerGooglePrefill] = useState(null);

  useEffect(() => {
    setLawyerStep(1);
    setLawFirmStep(1);
  }, [accountType]);

  const handleBackToTypeSelection = () => {
    navigate('/signup');
  };
  // Handle law firm submission to MongoDB
  const handleLawFirmSubmit = async () => {
    try {
      // Validate required fields except files
      const requiredFields = [
        'fullName',
        'email',
        'phone',
        'password',
        'firmName',
        'firmAddress',
        'regNumber',
        'cityState',
        'years',
        'specialization',
      ];

      const missingFields = requiredFields.filter(
        (field) => !lawFirmData[field]
      );
      if (missingFields.length > 0) {
        throw new Error(`Missing required fields: ${missingFields.join(', ')}`);
      }

      // Log the complete form data for debugging
      console.log('Complete form data:', {
        ...lawFirmData,
        password: '[HIDDEN]',
        confirmPassword: '[HIDDEN]',
      });

      const payload = new FormData();

      // Basic info with validation
      if (!lawFirmData.fullName?.trim()) {
        throw new Error('Full name is required');
      }
      const parts = lawFirmData.fullName.trim().split(/\s+/);
      const firstName = parts[0];
      const lastName = parts.length > 1 ? parts.slice(1).join(' ') : '';

      // Append basic info
      payload.append('fullName', lawFirmData.fullName.trim());
      payload.append('firstName', firstName);
      payload.append('lastName', lastName);
      payload.append('email', lawFirmData.email.trim());
      payload.append('password', lawFirmData.password);
      payload.append('phone', lawFirmData.phone.trim());
      payload.append('userType', 'firm');

      // Firm info
      payload.append('firmName', lawFirmData.firmName.trim());
      payload.append('firmAddress', lawFirmData.firmAddress.trim());
      payload.append('regNumber', lawFirmData.regNumber.trim());
      payload.append('cityState', lawFirmData.cityState.trim());
      payload.append('website', (lawFirmData.website || '').trim());

      // Professional info
      // Generate a temporary barId if not provided
      const tempBarId = `TEMP-${new Date().getTime()}-${Math.random().toString(36).substr(2, 9)}`;
      payload.append('barId', lawFirmData.barId?.trim() || tempBarId);
      payload.append('years', lawFirmData.years.toString());
      payload.append('specialization', lawFirmData.specialization.trim());

      // File handling - only append if they exist
      if (lawFirmData.idProof instanceof File) {
        payload.append('idProof', lawFirmData.idProof);
        console.log('Appending idProof file:', lawFirmData.idProof.name);
      }

      if (lawFirmData.barIdFile instanceof File) {
        payload.append('barIdFile', lawFirmData.barIdFile);
        console.log('Appending barIdFile:', lawFirmData.barIdFile.name);
      }

      // Log the FormData entries for debugging
      console.log('FormData contents:');
      for (let [key, value] of payload.entries()) {
        if (key === 'password') {
          console.log(`${key}: [HIDDEN]`);
        } else if (value instanceof File) {
          console.log(`${key}: File - ${value.name} (${value.type})`);
        } else {
          console.log(`${key}: ${value}`);
        }
      }

      // Attempt signup
      const user = await signup(payload);
      console.log('Law firm registration response:', user);

      if (!user) {
        throw new Error('No response received from server');
      }

      alert('Registration successful! Redirecting to dashboard...');
      navigate('/admin-dashboard');
    } catch (error) {
      // Enhanced error logging
      console.error('Law firm registration failed:', {
        message: error.message,
        response: error.response?.data,
        status: error.response?.status,
        stack: error.stack,
      });

      // Show a more user-friendly error message
      let errorMessage = 'Registration failed: ';
      if (error.response?.data?.message) {
        errorMessage += error.response.data.message;
      } else if (error.message) {
        errorMessage += error.message;
      } else {
        errorMessage +=
          'Please try again and ensure all required fields are filled.';
      }

      alert(errorMessage);
    }
  };

  // Keep existing OAuth handlers...

  // Google OAuth Success Handler for prefill only
  const handleGoogleSuccess = (credentialResponse) => {
    const decodeJwt = (token) => {
      try {
        const base64Url = token.split('.')[1];
        const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
        const jsonPayload = decodeURIComponent(
          atob(base64)
            .split('')
            .map(function (c) {
              return '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2);
            })
            .join('')
        );
        return JSON.parse(jsonPayload);
      } catch (e) {
        return {};
      }
    };
    const info = decodeJwt(credentialResponse.credential);
    switch (accountType) {
      case 'client':
        setClientGooglePrefill({ fullName: info.name, email: info.email });
        break;
      case 'lawyer':
        setLawyerGooglePrefill({ fullName: info.name, email: info.email });
        break;
      case 'lawfirm':
        setLawFirmData((prev) => ({
          ...prev,
          fullName: info.name || prev.fullName,
          email: info.email || prev.email,
        }));
        break;
      default:
        break;
    }
  };

  const handleGoogleError = (error) => {
    console.error('Google Sign In Failed:', error);
    setIsGoogleLoading(false);
    alert('Google Sign In Failed. Please try again.');
  };

  // Facebook OAuth Success Handler for prefill only
  const handleFacebookSuccess = (facebookData) => {
    const userInfo = {
      fullName: facebookData.name,
      email: facebookData.email,
    };
    let formContent = null;
    let progressIndicator = null;
    let pageTitle = 'Create Your Account';

    switch (accountType) {
      case 'client':
        setClientGooglePrefill(userInfo);
        break;
      case 'lawyer':
        setLawyerGooglePrefill(userInfo);
        break;
      case 'lawfirm':
        pageTitle = 'Create Your Business Account (Law Firm)';
        if (lawFirmStep === 1) {
          progressIndicator = 'Step 1 of 3';
          formContent = (
            <SignupLawFirmStep1
              formData={lawFirmData}
              setFormData={setLawFirmData}
              onNext={() => {
                const step1Fields = [
                  'fullName',
                  'email',
                  'phone',
                  'password',
                  'confirmPassword',
                ];
                const missingFields = step1Fields.filter(
                  (field) => !lawFirmData[field]
                );
                if (missingFields.length > 0) {
                  alert(
                    `Please fill in all required fields: ${missingFields.join(', ')}`
                  );
                  return;
                }
                setLawFirmStep(2);
              }}
              googlePrefill={
                lawFirmData.fullName && lawFirmData.email
                  ? { fullName: lawFirmData.fullName, email: lawFirmData.email }
                  : null
              }
            />
          );
        } else if (lawFirmStep === 2) {
          progressIndicator = 'Step 2 of 3';
          formContent = (
            <SignupLawFirmStep2
              formData={lawFirmData}
              setFormData={setLawFirmData}
              onNext={() => {
                const step2Fields = [
                  'firmName',
                  'firmAddress',
                  'regNumber',
                  'cityState',
                ];
                const missingFields = step2Fields.filter(
                  (field) => !lawFirmData[field]
                );
                if (missingFields.length > 0) {
                  alert(
                    `Please fill in all required fields: ${missingFields.join(', ')}`
                  );
                  return;
                }
                setLawFirmStep(3);
              }}
              onBack={() => setLawFirmStep(1)}
            />
          );
        } else {
          progressIndicator = 'Step 3 of 3';
          formContent = (
            <SignupLawFirmStep3
              formData={lawFirmData}
              setFormData={setLawFirmData}
              onBack={() => setLawFirmStep(2)}
              onSubmit={() => {
                const step3Fields = ['barId', 'years', 'specialization'];
                const missingFields = step3Fields.filter(
                  (field) => !lawFirmData[field]
                );
                if (missingFields.length > 0) {
                  alert(
                    `Please fill in all required fields: ${missingFields.join(', ')}`
                  );
                  return;
                }
                handleLawFirmSubmit();
              }}
            />
          );
        }
        break;

      default:
        break;
    }
  };

  const handleFacebookError = (error) => {
    console.error('Facebook Sign In Failed:', error);
    setIsFacebookLoading(false);
    alert('Facebook Sign In Failed. Please try again.');
  };

  let formContent = null;
  let progressIndicator = null;
  let pageTitle = 'Create Your Account';

  switch (accountType) {
    case 'client':
      pageTitle = 'Create Your User Account';
      formContent = (
        <SignupClient
          role="client"
          onSuccess={() => navigate('/client/dashboard')}
          googlePrefill={clientGooglePrefill}
        />
      );
      break;

    case 'lawyer':
      pageTitle = 'Create Your Attorney/Lawyer Account';
      formContent = (
        <SignupLawyer
          onSuccess={() => navigate('/attorney-dashboard')}
          googlePrefill={lawyerGooglePrefill}
        />
      );
      break;

    case 'lawfirm':
      pageTitle = 'Create Your Business Account (Law Firm)';
      if (lawFirmStep === 1) {
        progressIndicator = 'Step 1 of 3';
        formContent = (
          <SignupLawFirmStep1
            formData={lawFirmData}
            setFormData={setLawFirmData}
            onNext={() => setLawFirmStep(2)}
            googlePrefill={
              lawFirmData.fullName && lawFirmData.email
                ? { fullName: lawFirmData.fullName, email: lawFirmData.email }
                : null
            }
          />
        );
      } else if (lawFirmStep === 2) {
        progressIndicator = 'Step 2 of 3';
        formContent = (
          <SignupLawFirmStep2
            formData={lawFirmData}
            setFormData={setLawFirmData}
            onNext={() => setLawFirmStep(3)}
            onBack={() => setLawFirmStep(1)}
          />
        );
      } else {
        progressIndicator = 'Step 3 of 3';
        formContent = (
          <SignupLawFirmStep3
            formData={lawFirmData}
            setFormData={setLawFirmData}
            onBack={() => setLawFirmStep(2)}
            onSubmit={handleLawFirmSubmit} // Changed to use the new handler
          />
        );
      }
      break;

    default:
      formContent = (
        <p>No account type selected. Please go back and select one.</p>
      );
  }

  return (
    <div className="signup-split-container">
      <div className="signup-split-left">
        <div className="signup-form-outer-center">
          <h2 className="signup-heading">{pageTitle}</h2>

          {accountType === 'lawfirm' && (
            <div style={{ marginBottom: 16 }}>
              <ProgressBarComponent
                steps={LAW_FIRM_STEPS}
                currentStep={lawFirmStep}
                title="Law Firm Signup"
                showPercentage={false}
                inline={true}
              />
            </div>
          )}

          {formContent}

          <div style={{ marginTop: '24px', textAlign: 'center' }}>
            <button
              type="button"
              className="btn btn-primary btn-large"
              style={{ marginRight: '10px' }}
              onClick={handleBackToTypeSelection}
            >
              Back to Account Type
            </button>
          </div>

          <div className="signup-login-link">
            Already have an account? <a href="/loginPage">Sign in</a>
          </div>
        </div>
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
            Welcome to AdvocateUS Law Firm Portal
          </h2>
          <p
            style={{ color: '#fff', textShadow: '0 2px 8px rgba(0,0,0,0.35)' }}
          >
            Register as a client, lawyer, or law firm to access your
            personalized legal dashboard and services.
          </p>
        </div>
      </div>
    </div>
  );
};

export default SignupPage;
