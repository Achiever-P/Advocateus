import React, { createContext, useContext, useState, useCallback } from 'react';
import {
  handleApiError,
  getUserFriendlyMessage,
  logError,
} from '../../utils/client/errorHandler';

const ErrorContext = createContext();

export const useError = () => {
  const context = useContext(ErrorContext);
  if (!context) {
    throw new Error('useError must be used within an ErrorProvider');
  }
  return context;
};

export const ErrorProvider = ({ children }) => {
  const [error, setError] = useState(null);
  const [toast, setToast] = useState(null);

  const handleError = useCallback((error, context = '') => {
    const appError = handleApiError(error);
    const userMessage = getUserFriendlyMessage(appError);

    // Log the error
    logError(appError, context);

    // Set the error state
    setError({ ...appError, userMessage });

    // Show toast notification
    setToast({
      message: userMessage,
      type: appError.status >= 500 ? 'error' : 'warning',
      visible: true,
    });

    // Auto-clear toast after 5 seconds
    setTimeout(() => {
      setToast((prev) => (prev ? { ...prev, visible: false } : null));
    }, 5000);
  }, []);

  const clearError = useCallback(() => {
    setError(null);
    setToast(null);
  }, []);

  return (
    <ErrorContext.Provider value={{ error, toast, handleError, clearError }}>
      {children}
      {toast?.visible && (
        <div className={`error-toast ${toast.type}`}>
          <div className="toast-content">
            <span className="toast-message">{toast.message}</span>
            <button
              className="toast-close"
              onClick={() =>
                setToast((prev) => (prev ? { ...prev, visible: false } : null))
              }
            >
              ×
            </button>
          </div>
        </div>
      )}
    </ErrorContext.Provider>
  );
};
