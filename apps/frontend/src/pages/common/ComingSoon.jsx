import React from 'react';

const ComingSoon = ({ title = 'Coming Soon', description = 'This feature is currently under development.', ctaLabel = 'Back to Dashboard', onCtaClick }) => {
  return (
    <div style={{
      minHeight: '60vh',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '2rem'
    }}>
      <div style={{
        maxWidth: 720,
        width: '100%',
        backgroundColor: '#ffffff',
        borderRadius: 12,
        boxShadow: '0 10px 25px rgba(0,0,0,0.08)',
        padding: '2rem',
        textAlign: 'center',
        border: '1px solid #e5e7eb'
      }}>
        <div style={{
          width: 80,
          height: 80,
          borderRadius: '50%',
          margin: '0 auto 1rem',
          background:
            'linear-gradient(135deg, var(--primary, #193569), var(--primary-light, #2c4f7c))',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          color: '#fff',
          fontWeight: 700,
          fontSize: 20,
          letterSpacing: 0.5
        }}>AU</div>
        <h1 style={{
          margin: 0,
          fontFamily: "'Cormorant Garamond', serif",
          fontWeight: 700,
          color: 'var(--primary-dark, #12284a)'
        }}>{title}</h1>
        <p style={{
          color: '#4b5563',
          marginTop: 8,
          marginBottom: 16
        }}>{description}</p>
        {onCtaClick && (
          <button onClick={onCtaClick} style={{
            backgroundColor: 'var(--primary, #193569)',
            color: '#fff',
            border: 'none',
            padding: '0.75rem 1.25rem',
            borderRadius: 8,
            cursor: 'pointer',
            fontWeight: 600
          }}>{ctaLabel}</button>
        )}
      </div>
    </div>
  );
};

export default ComingSoon;


