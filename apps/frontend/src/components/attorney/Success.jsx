import React from 'react';
import { useLocation, useNavigate } from 'react-router-dom';

const Success = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const paymentId = location.state?.paymentId || 'N/A';

  return (
    <div
      style={{
        maxWidth: '500px',
        margin: '2rem auto',
        padding: '2rem',
        border: '1px solid #e0e0e0',
        borderRadius: '10px',
        boxShadow: '0 4px 6px rgba(0, 0, 0, 0.1)',
        background: '#fff',
        fontFamily: 'Arial, sans-serif',
        textAlign: 'center',
      }}
    >
      <h2 style={{ color: '#4CAF50', marginBottom: '1rem' }}>
        Payment Successful! 🎉
      </h2>
      <p style={{ marginBottom: '0.5rem' }}>Thank you for your payment.</p>
      <p style={{ marginBottom: '1.5rem' }}>
        Transaction ID: <strong>{paymentId}</strong>
      </p>
      <button
        onClick={() => navigate('/')}
        style={{
          padding: '0.75rem 1.5rem',
          background: '#4CAF50',
          color: 'white',
          border: 'none',
          borderRadius: '5px',
          fontSize: '1rem',
          cursor: 'pointer',
          transition: 'background 0.3s',
        }}
        onMouseOver={(e) => (e.target.style.background = '#45a049')}
        onMouseOut={(e) => (e.target.style.background = '#4CAF50')}
      >
        Back to Home
      </button>
    </div>
  );
};

export default Success;
