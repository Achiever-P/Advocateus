import React, { useEffect, useState } from 'react';
import { FaCalendarCheck } from 'react-icons/fa';
import api from '../../config/api.js';

const MyRequests = ({ onCardClick }) => {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    api
      .get('/v1/attorney/requests')
      .then((res) => {
        console.log('Requests response:', res.data);
        setRequests(res.data);
      })
      .catch((err) => {
        console.error('Error fetching requests:', err);
        setError(err.response?.data?.error || 'Failed to fetch requests');
      })
      .finally(() => setLoading(false));
  }, []);

  const pendingRequests = requests.filter((req) => req.status === 'Pending');
  const pendingCount = pendingRequests.length;

  const handleCardClick = () => {
    if (onCardClick) {
      onCardClick(requests);
    }
  };

  return (
    <div
      style={{
        cursor: 'pointer',
        position: 'relative',
        display: 'flex',
        alignItems: 'center',
        gap: '12px',
        padding: '16px',
        background: '#f8fafc',
        borderRadius: '12px',
        border: '1.5px solid #e2e8f0',
        transition: 'all 0.2s ease',
        minHeight: '80px',
      }}
      onClick={handleCardClick}
      onMouseOver={(e) => {
        e.currentTarget.style.background = '#f1f5f9';
        e.currentTarget.style.borderColor = '#cbd5e1';
      }}
      onMouseOut={(e) => {
        e.currentTarget.style.background = '#f8fafc';
        e.currentTarget.style.borderColor = '#e2e8f0';
      }}
    >
      <div
        style={{
          background: 'linear-gradient(135deg, #3b82f6 0%, #1d4ed8 100%)',
          borderRadius: '12px',
          padding: '12px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          color: 'white',
          fontSize: '20px',
          minWidth: '48px',
          height: '48px',
          position: 'relative',
        }}
      >
        <FaCalendarCheck />
        {pendingCount > 0 && (
          <span
            style={{
              position: 'absolute',
              top: -6,
              right: -6,
              background: '#f59e0b',
              color: 'white',
              borderRadius: '50%',
              padding: '2px 8px',
              fontSize: 12,
              fontWeight: 700,
              zIndex: 2,
              minWidth: '20px',
              height: '20px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            {pendingCount}
          </span>
        )}
      </div>
      <div style={{ flex: 1 }}>
        <h4
          style={{
            margin: 0,
            fontSize: '18px',
            fontWeight: 700,
            color: '#1e293b',
            marginBottom: '4px',
          }}
        >
          {pendingCount}
        </h4>
        <p
          style={{
            margin: 0,
            fontSize: '14px',
            color: '#64748b',
            fontWeight: 500,
          }}
        >
          My Requests
        </p>
      </div>
    </div>
  );
};

export default MyRequests;
