import React, { useEffect, useState } from 'react';
import axios from '../../utils/legal/axiosInstance.js'; // Adjust as needed
import { useNavigate, useLocation } from 'react-router-dom';

const VerifyEmail = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [status, setStatus] = useState('verifying'); // verifying | success | error
  const [message, setMessage] = useState('');

  useEffect(() => {
    const queryParams = new URLSearchParams(location.search);
    const token = queryParams.get('token');
    const email = queryParams.get('email');

    if (!token || !email) {
      setStatus('error');
      setMessage('Invalid or missing verification link');
      return;
    }

    axios
      .get(`/auth/verify-email?token=${token}&email=${email}`)
      .then((res) => {
        setStatus('success');
        setMessage(res.data.message || 'Email verified successfully!');
        setTimeout(() => navigate('/login'), 3000); // redirect after 3 seconds
      })
      .catch((err) => {
        console.error(err);
        setStatus('error');
        setMessage(
          err?.response?.data?.error ||
            'Failed to verify email. Please try again.'
        );
      });
  }, [location, navigate]);

  return (
    <div style={styles.container}>
      <div style={styles.card}>
        {status === 'verifying' && <p>Verifying your email...</p>}
        {status === 'success' && (
          <>
            <h2 style={{ color: 'green' }}>✅ Success</h2>
            <p>{message}</p>
            <p>Redirecting to login...</p>
          </>
        )}
        {status === 'error' && (
          <>
            <h2 style={{ color: 'red' }}>❌ Error</h2>
            <p>{message}</p>
          </>
        )}
      </div>
    </div>
  );
};

const styles = {
  container: {
    minHeight: '100vh',
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    background: '#f9f9f9',
  },
  card: {
    padding: '30px',
    borderRadius: '10px',
    background: '#fff',
    boxShadow: '0 0 10px rgba(0,0,0,0.1)',
    textAlign: 'center',
    maxWidth: '400px',
  },
};

export default VerifyEmail;
