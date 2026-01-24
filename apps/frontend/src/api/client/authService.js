import api from '../../config/api';

// const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api'; // Removed

/**
 * Service for handling authentication related API calls
 */
class AuthService {
  constructor() {
    this.csrfToken = null;
  }

  async getCsrfToken() {
    if (!this.csrfToken) {
      try {
        const response = await api.get('/csrf-token');
        this.csrfToken = response.data.csrfToken;
        return this.csrfToken;
      } catch (error) {
        console.error('Failed to get CSRF token:', error);
        throw error;
      }
    }
    return this.csrfToken;
  }

  /**
   * Register a new client user
   * @param {Object} userData - Client registration data
   * @returns {Promise} - API response
   */
  async register(userData) {
    try {
      const csrf = await this.getCsrfToken();
      const response = await api.post('/auth/register', userData, {
        headers: {
          'X-CSRF-Token': csrf,
        },
      });
      if (response.data.token) {
        localStorage.setItem('authToken', response.data.token);
        localStorage.setItem('user', JSON.stringify(response.data.user));
      }
      return response.data;
    } catch (error) {
      throw this.handleError(error);
    }
  }

  /**
   * Track login attempts and implement lockout
   * @param {string} email - User's email
   * @returns {Object} Lockout status
   */
  async checkLoginAttempts(email) {
    const key = `login_attempts:${email}`;
    const lockoutKey = `login_lockout:${email}`;

    // Check if user is locked out
    const lockoutUntil = localStorage.getItem(lockoutKey);
    if (lockoutUntil && new Date(lockoutUntil) > new Date()) {
      const minutesLeft = Math.ceil(
        (new Date(lockoutUntil) - new Date()) / 60000
      );
      throw new Error(
        `Account is locked. Please try again in ${minutesLeft} minutes.`
      );
    }

    // Get current attempts
    const attempts = parseInt(localStorage.getItem(key) || '0');

    if (attempts >= 5) {
      // Set 15-minute lockout
      const lockoutTime = new Date(Date.now() + 15 * 60000);
      localStorage.setItem(lockoutKey, lockoutTime.toISOString());
      localStorage.removeItem(key); // Reset attempts
      throw new Error(
        'Too many login attempts. Account locked for 15 minutes.'
      );
    }

    return { attempts, remainingAttempts: 5 - attempts };
  }

  /**
   * Increment login attempts
   * @param {string} email - User's email
   */
  incrementLoginAttempts(email) {
    const key = `login_attempts:${email}`;
    const attempts = parseInt(localStorage.getItem(key) || '0');
    localStorage.setItem(key, (attempts + 1).toString());
  }

  /**
   * Reset login attempts on successful login
   * @param {string} email - User's email
   */
  resetLoginAttempts(email) {
    localStorage.removeItem(`login_attempts:${email}`);
    localStorage.removeItem(`login_lockout:${email}`);
  }

  /**
   * Login a user
   * @param {string} email - User email
   * @param {string} password - User password
   * @returns {Promise} - API response with user data and token
   */
  async login(email, password) {
    try {
      console.log('Attempting login for:', email);
      const csrf = await this.getCsrfToken();
      console.log('Fetched CSRF token:', csrf);

      await this.checkLoginAttempts(email);
      console.log('Login attempts check passed.');

      const response = await api.post(
        '/auth/login',
        { email, password },
        {
          headers: {
            'X-CSRF-Token': csrf,
          },
        }
      );

      console.log('Login API response received:', response);

      if (response.data.token) {
        localStorage.setItem('authToken', response.data.token);
        this.resetLoginAttempts(email);
        console.log('Login successful.');
        return response.data;
      }
      console.error('Login failed: No token in response data.', response.data);
      throw new Error('User not registered. Please sign up!');
    } catch (error) {
      console.error('Login process error:', error);
      // Check if the error is from checkLoginAttempts or API
      if (error.message && error.message.includes('locked')) {
        // This is a lockout error, re-throw directly
        throw error;
      } else {
        // This is likely an API error or other unexpected issue
        this.incrementLoginAttempts(email);
        throw this.handleError(error);
      }
    }
  }

  /**
   * Logout a user
   * @returns {Promise} - API response
   */
  async logout() {
    try {
      const csrf = await this.getCsrfToken();
      await api.post(
        '/auth/logout',
        {},
        {
          headers: {
            'X-CSRF-Token': csrf,
          },
        }
      );
      localStorage.removeItem('authToken');
      this.csrfToken = null;
    } catch (error) {
      console.error('Logout error:', error);
      localStorage.removeItem('authToken');
      this.csrfToken = null;
    }
  }

  /**
   * Get the current authenticated user
   * @returns {Object|null} - User object or null if not authenticated
   */
  getCurrentUser() {
    const user = localStorage.getItem('user');
    return user ? JSON.parse(user) : null;
  }

  /**
   * Check if user is authenticated
   * @returns {boolean} - True if authenticated
   */
  isAuthenticated() {
    return !!localStorage.getItem('authToken');
  }

  /**
   * Handle API errors
   * @param {Object} error - Axios error object
   * @returns {Error} - Throws a new error with a user-friendly message
   */
  handleError(error) {
    console.error('API Error:', error);
    const errorMessage =
      error.response?.data?.message || 'An unexpected error occurred';
    return new Error(errorMessage);
  }

  // Add endpoints from src/services/api.js authAPI
  async forgotPassword(email) {
    try {
      const response = await api.post('/auth/forgot-password', { email });
      return response.data;
    } catch (error) {
      throw this.handleError(error);
    }
  }

  async resetPassword(token, password) {
    try {
      const response = await api.post('/auth/reset-password', {
        token,
        password,
      });
      return response.data;
    } catch (error) {
      throw this.handleError(error);
    }
  }

  async verifyEmail(token) {
    try {
      const response = await api.get(`/auth/verify-email/${token}`);
      return response.data;
    } catch (error) {
      throw this.handleError(error);
    }
  }

  async getUser() {
    try {
      const response = await api.get('/auth/me');
      return response.data;
    } catch (error) {
      throw this.handleError(error);
    }
  }

  async updateProfile(userData) {
    try {
      const response = await api.put('/auth/profile', userData);
      return response.data;
    } catch (error) {
      throw this.handleError(error);
    }
  }

  async changePassword(passwords) {
    try {
      const response = await api.post('/auth/change-password', passwords);
      return response.data;
    } catch (error) {
      throw this.handleError(error);
    }
  }
}

export default new AuthService();
