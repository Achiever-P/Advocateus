import React from 'react';

// 🌀 Loading Spinner Component with Smooth Animation
const LoadingSpinner = ({
  size = 20,
  color = '#3b82f6',
  bgColor = 'rgba(255, 255, 255, 0.3)',
  thickness = 2,
  className = '',
  buttonMode = false,
}) => {
  const spinnerStyle = {
    display: 'inline-block',
    width: `${size}px`,
    height: `${size}px`,
    border: `${thickness}px solid ${bgColor}`,
    borderTopColor: color,
    borderRadius: '50%',
    animation: 'spin 0.8s linear infinite',
    verticalAlign: 'middle',
    ...(buttonMode && { marginRight: '0.5rem' }),
  };

  return (
    <>
      <span
        className={`spinner ${className}`}
        style={spinnerStyle}
        aria-hidden="true"
      />
      <style jsx>{`
        @keyframes spin {
          to {
            transform: rotate(360deg);
          }
        }
        @media (prefers-reduced-motion: reduce) {
          .spinner {
            animation: none;
            border-top-color: ${color};
            border-right-color: ${color};
          }
        }
      `}</style>
    </>
  );
};

// 🎯 Button Loading State Component
export const LoadingButton = ({
  children,
  loading = false,
  disabled = false,
  ...props
}) => {
  return (
    <button
      className={`btn ${loading ? 'loading' : ''}`}
      disabled={disabled || loading}
      {...props}
    >
      {loading && <LoadingSpinner buttonMode size={16} color="white" />}
      {children}
    </button>
  );
};

// 💅 Default CSS (put this in your global CSS file)
/*
.btn.loading {
  cursor: not-allowed;
  opacity: 0.8;
  position: relative;
}

.btn.loading::after {
  content: '';
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
}
*/

export default LoadingSpinner;
