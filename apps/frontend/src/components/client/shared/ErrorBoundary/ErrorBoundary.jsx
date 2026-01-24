import React from 'react';
import { useError } from '../../../../context/client/ErrorContext';
import { logError } from '../../../../utils/client/errorHandler';
import './ErrorBoundary.css';

class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null, errorInfo: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    this.setState({ errorInfo });
    // Log to error reporting service
    logError(error, 'React Error Boundary');
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="error-boundary">
          <div className="error-content">
            <h2>Something went wrong</h2>
            <p>We're sorry, but there was an error loading this component.</p>
            <div className="error-actions">
              <button
                className="retry-button"
                onClick={() => {
                  this.setState({
                    hasError: false,
                    error: null,
                    errorInfo: null,
                  });
                  window.location.reload();
                }}
              >
                Retry
              </button>
              <button
                className="home-button"
                onClick={() => (window.location.href = '/')}
              >
                Go to Home
              </button>
            </div>
            {process.env.NODE_ENV === 'development' && (
              <details className="error-details">
                <summary>Error Details</summary>
                <div className="error-stack">
                  <h4>Error:</h4>
                  <pre>{this.state.error?.toString()}</pre>
                  <h4>Component Stack:</h4>
                  <pre>{this.state.errorInfo?.componentStack}</pre>
                </div>
              </details>
            )}
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

// Higher-order component to handle API errors
export const withErrorHandling = (WrappedComponent) => {
  return function WithErrorHandling(props) {
    const { handleError } = useError();

    return (
      <ErrorBoundary>
        <WrappedComponent {...props} onError={handleError} />
      </ErrorBoundary>
    );
  };
};

export default ErrorBoundary;
