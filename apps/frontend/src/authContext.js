import React, { createContext, useState, useEffect, useContext } from 'react';
import authService from './services/authService';

// Create the authentication context
export const AuthContext = createContext();

// Create a custom hook for using the auth context
export const useAuth = () => useContext(AuthContext);
zz;

export const AuthProvider = ({ children }) => {
  const [currentUser, setCurrentUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const token = localStorage.getItem('token');

  // Initialize authentication state
  useEffect(() => {
    const initializeAuth = async () => {
      try {
        setLoading(true);

        // Check if user is authenticated
        if (authService.isAuthenticated()) {
          // Try to get user profile from API
          try {
            const response = await authService.getProfile();
            setCurrentUser(response.user);
            authService.storeUser(response.user);
          } catch (profileError) {
            console.error('Failed to get profile:', profileError);
            // If profile fetch fails, try to use stored user data
            const storedUser = authService.getStoredUser();
            if (storedUser) {
              setCurrentUser(storedUser);
            } else {
              // Clear auth if no valid user data
              authService.clearAuth();
            }
          }
        } else {
          // Check for stored user data (for backward compatibility)
          const storedUser = authService.getStoredUser();
          if (storedUser) {
            setCurrentUser(storedUser);
          }
        }
      } catch (err) {
        console.error('Auth initialization error:', err);
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    initializeAuth();
  }, []);

  // Register a new user
  const register = async (userData) => {
    try {
      setError(null);
      const response = await authService.register(userData);

      // Set current user and store in localStorage
      setCurrentUser(response.user);
      authService.storeUser(response.user);

      return response.user;
    } catch (err) {
      setError(err.message);
      throw err;
    }
  };

  // Log in an existing user
  const login = async (email, password) => {
    try {
      setError(null);
      const response = await authService.login(email, password);

      // Set current user and store in localStorage
      setCurrentUser(response.user);
      authService.storeUser(response.user);

      return response.user;
    } catch (err) {
      setError(err.message);
      throw err;
    }
  };

  // Log out the current user
  const logout = async () => {
    // Clear localStorage and state first
    authService.clearAuth();
    setCurrentUser(null);
    setError(null);

    // Optionally, make the logout API call (but don't wait for it)
    authService.logout().catch((err) => {
      console.error('Logout error:', err);
    });

    // Now force a hard reload to login page
    window.location.replace('/login');
  };

  // Update user information
  const updateUser = (userData) => {
    const updatedUser = { ...currentUser, ...userData };
    setCurrentUser(updatedUser);
    authService.storeUser(updatedUser);
  };

  // Refresh user profile from server
  const refreshProfile = async () => {
    try {
      if (authService.isAuthenticated()) {
        const response = await authService.getProfile();
        setCurrentUser(response.user);
        authService.storeUser(response.user);
        return response.user;
      }
    } catch (err) {
      console.error('Profile refresh error:', err);
      throw err;
    }
  };

  // Check if user is authenticated
  const isAuthenticated = () => {
    return authService.isAuthenticated() && !!currentUser;
  };

  // Check if user has specific role
  const hasRole = (role) => {
    return currentUser && currentUser.role === role;
  };

  // Check if user has specific user type
  const hasUserType = (userType) => {
    return currentUser && currentUser.userType === userType;
  };

  const value = {
    currentUser,
    loading,
    error,
    register,
    login,
    logout,
    updateUser,
    refreshProfile,
    isAuthenticated,
    hasRole,
    hasUserType,
  };

  return (
    <AuthContext.Provider
      value={{ currentUser, isAuthenticated, login, logout, token }}
    >
      {children}
    </AuthContext.Provider>
  );
};
