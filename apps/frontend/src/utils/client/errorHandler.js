// Custom error class for application errors
export class AppError extends Error {
  constructor(message, code, status, originalError = null) {
    super(message);
    this.code = code;
    this.status = status;
    this.name = 'AppError';
    this.originalError = originalError;
    this.response = originalError?.response;
    this.data = originalError?.response?.data;
  }
}

// Centralized error handling for API errors
export const handleApiError = (error) => {
  if (error instanceof AppError) {
    return error;
  }

  const status = error.response?.status;
  const originalMessage =
    error.response?.data?.message || 'An unexpected error occurred';

  switch (status) {
    case 400:
      return new AppError(originalMessage, 'VALIDATION_ERROR', 400, error);
    case 401:
      return new AppError(
        'Authentication required',
        'UNAUTHORIZED',
        401,
        error
      );
    case 403:
      return new AppError('Access denied', 'FORBIDDEN', 403, error);
    case 404:
      return new AppError('Resource not found', 'NOT_FOUND', 404, error);
    case 409:
      return new AppError(originalMessage, 'CONFLICT', 409, error);
    case 500:
      return new AppError('Internal server error', 'SERVER_ERROR', 500, error);
    default:
      return new AppError(
        originalMessage,
        'UNKNOWN_ERROR',
        status || 500,
        error
      );
  }
};

// User-friendly error messages
export const getUserFriendlyMessage = (error) => {
  const messageMap = {
    VALIDATION_ERROR: 'Please check your input and try again',
    UNAUTHORIZED: 'Please log in to continue',
    FORBIDDEN: "You don't have permission to perform this action",
    NOT_FOUND: 'The requested resource was not found',
    CONFLICT: 'This action cannot be completed due to a conflict',
    SERVER_ERROR: 'Something went wrong. Please try again later',
    NETWORK_ERROR:
      'Unable to connect to the server. Please check your internet connection',
    UNKNOWN_ERROR: 'An unexpected error occurred. Please try again',
  };

  return messageMap[error.code] || messageMap.UNKNOWN_ERROR;
};

// Error logging utility
export const logError = (error, context = '') => {
  const timestamp = new Date().toISOString();
  const errorLog = {
    timestamp,
    context,
    error: {
      name: error.name,
      message: error.message,
      code: error.code,
      status: error.status,
      stack: error.stack,
    },
  };

  // Log to console in development
  if (process.env.NODE_ENV === 'development') {
    console.error('Error Log:', errorLog);
  }

  // TODO: Implement error reporting service integration
  // Example: Sentry.captureException(error, { extra: errorLog });
};
