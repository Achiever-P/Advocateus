// src/pages/SignupUserType.jsx
import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../config/api';
import { useAuth } from '../context/client/AuthContext';
import '../styles/pages/SignupGlobal.css';

const SignupUserType = () => {
  const navigate = useNavigate();
  const { login, setUserData } = useAuth();
  const [selectedRole, setSelectedRole] = useState(null);
  const [isGoogleLoading, setIsGoogleLoading] = useState(false);

  const accountTypes = [
    {
      value: 'client',
      label: 'Client',
      description: 'I need legal services and want to connect with lawyers',
      icon: '👤',
    },
    {
      value: 'lawyer',
      label: 'Lawyer/Attorney',
      description: 'I am a legal professional providing services',
      icon: '⚖️',
    },
    {
      value: 'lawfirm',
      label: 'Law Firm',
      description: 'I represent a law firm with multiple attorneys',
      icon: '🏢',
    },
  ];

  const handleTypeSelection = (type) => {
    setSelectedRole(type);
  };

  const handleGoogleSuccess = async (credentialResponse) => {
    if (!selectedRole) {
      alert('Please select an account type first');
      return;
    }

    setIsGoogleLoading(true);
    try {
      console.log('Google OAuth success for role:', selectedRole);
      console.log('Credential:', credentialResponse.credential);

      // Use the configured api instance instead of direct fetch
      const response = await api.post('/v1/auth/google', {
        credential: credentialResponse.credential,
        role: selectedRole,
      });

      const data = response.data;

      if (response.status === 200) {
        if (selectedRole === 'client') {
          // Client: Direct navigation, no extra forms
          const token = data.accessToken || data.token;
          const user = data.user;

          if (token && user) {
            setUserData(user, token);
          }
          navigate('/dashboard');
        } else {
          // Lawyer/Firm: Show Step 2 form
          navigate(`/signup/${selectedRole}/step2`, {
            state: {
              googleData: data.googleData, // Pre-fill name, email
              userId: data.userId, // To link the Step 2 data
            },
          });
        }
      } else {
        alert(data.message || 'Google signup failed. Please try again.');
      }
    } catch (error) {
      console.error('Google signup error:', error);
      alert(
        error.response?.data?.message ||
          'Google signup failed. Please try again.'
      );
    } finally {
      setIsGoogleLoading(false);
    }
  };

  const handleGoogleError = () => {
    alert('Google signup failed. Please try again.');
    setIsGoogleLoading(false);
  };

  const cardStyle = (selected) => ({
    padding: '1.5rem',
    border: `2px solid ${selected ? '#2563eb' : '#e5e7eb'}`,
    borderRadius: 12,
    cursor: 'pointer',
    background: selected ? '#f4f8ff' : '#fff',
    color: selected ? '#2563eb' : '#374151',
    fontWeight: selected ? 600 : 500,
    boxShadow: selected
      ? '0 4px 12px rgba(37, 99, 235, 0.15)'
      : '0 2px 4px rgba(0, 0, 0, 0.1)',
    transition: 'all 0.2s ease',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    textAlign: 'center',
    minHeight: 160,
  });

  return (
    <div className="signup-split-container">
      <div className="signup-split-left">
        <div className="signup-form-outer-center">
          <h2
            className="signup-heading"
            style={{ textAlign: 'center', marginBottom: 8 }}
          >
            Choose Your Account Type
          </h2>
          <p
            className="signup-desc"
            style={{
              textAlign: 'center',
              marginBottom: 32,
              color: '#6b7280',
              fontWeight: 500,
            }}
          >
            Select the type of account that best describes your role in the
            legal ecosystem.
          </p>

          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              gap: '1rem',
              marginBottom: 24,
            }}
          >
            {accountTypes.map((type) => (
              <div
                key={type.value}
                style={cardStyle(selectedRole === type.value)}
                onClick={() => handleTypeSelection(type.value)}
                onKeyDown={(e) =>
                  e.key === 'Enter' && handleTypeSelection(type.value)
                }
                tabIndex={0}
                role="button"
                aria-pressed={selectedRole === type.value}
              >
                <div style={{ fontSize: '2rem', marginBottom: '0.5rem' }}>
                  {type.icon}
                </div>
                <h3 style={{ margin: '0 0 0.5rem 0', fontSize: '1.1rem' }}>
                  {type.label}
                </h3>
                <p style={{ margin: 0, fontSize: '0.9rem', opacity: 0.8 }}>
                  {type.description}
                </p>
              </div>
            ))}
          </div>

          {/* Google OAuth Button - Only show if role is selected */}
          {/* Removed Google OAuth button and related logic as per new workflow */}
          {selectedRole && (
            <div style={{ marginBottom: 24 }}>
              <div style={{ textAlign: 'center', marginBottom: 16 }}>
                <span style={{ color: '#64748b', fontSize: '14px' }}></span>
              </div>
              <button
                onClick={() => navigate(`/signup/${selectedRole}`)}
                className="btn btn-primary btn-large"
                style={{ width: '100%' }}
              >
                Continue Your Registration
              </button>
            </div>
          )}

          <div className="signup-login-link">
            Already have an account? <Link to="/login">Sign in</Link>
          </div>
        </div>
      </div>

      <div
        className="signup-split-right"
        style={{
          backgroundImage:
            "linear-gradient(rgba(34,44,64,0.55), rgba(34,44,64,0.55)), url('/high-angle-man-working-as-lawyer.jpg')",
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
            Welcome to AdvocateUS
          </h2>
          <p
            style={{ color: '#fff', textShadow: '0 2px 8px rgba(0,0,0,0.35)' }}
          >
            Join our legal platform and connect with the right people for your
            legal needs.
          </p>
        </div>
      </div>
    </div>
  );
};

export default SignupUserType;
