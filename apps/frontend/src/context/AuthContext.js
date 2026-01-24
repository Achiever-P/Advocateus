// src/context/AuthContext.js
import React, { createContext, useContext, useState, useEffect } from 'react';
import api from '../api/axios'; // Axios instance with baseURL and headers
import { useNavigate } from 'react-router-dom';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [currentUser, setCurrentUser] = useState(null);
  const [token, setToken] = useState(localStorage.getItem('token') || null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const navigate = useNavigate();

  // Check if user is authenticated (computed property)
  const isAuthenticated = !!currentUser;

  // Fetch user profile if token exists
  useEffect(() => {
    if (token) {
      api
        .get('/auth/me')
        .then((res) => setCurrentUser(res.data.user))
        .catch(() => {
          // If token is invalid, remove it
          localStorage.removeItem('token');
          setCurrentUser(null);
        })
        .finally(() => setLoading(false));
    } else {
      setLoading(false);
    }
  }, [token]);

  // Login function
  const login = async (email, password) => {
    setLoading(true);
    setError(null);
    try {
      const res = await api.post('/auth/login', { email, password });
      localStorage.setItem('token', res.data.token);
      setCurrentUser(res.data.user);

      // Redirect based on role
      const { role } = res.data.user;
      switch (role) {
        case 'client':
          navigate('/client/dashboard');
          break;
        case 'attorney':
        case 'lawyer':
          navigate('/attorney/dashboard');
          break;
        case 'employee':
          navigate('/employee/dashboard');
          break;
        case 'admin':
          navigate('/admin/dashboard');
          break;
        default:
          navigate('/');
      }
    } catch (err) {
      const errorMessage =
        err.response?.data?.message || 'User not registered. Please sign up!';
      setError(errorMessage);
      throw new Error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  // Register function (existing)
  const register = async (role, data) => {
    setLoading(true);
    setError(null);
    try {
      const res = await api.post(`/auth/register/${role}`, data);
      localStorage.setItem('token', res.data.token);
      setCurrentUser(res.data.user);

      console.log('Token:', res.data.token);
      console.log('User Role:', res.data.user.role);

      // Redirect based on role
      const { role: userRole } = res.data.user;
      switch (userRole) {
        case 'client':
          navigate('/client/dashboard');
          break;
        case 'attorney':
        case 'lawyer':
          navigate('/attorney/dashboard');
          break;
        case 'employee':
          navigate('/employee/dashboard');
          break;
        case 'admin':
          navigate('/admin/dashboard');
          break;
        default:
          navigate('/');
      }
    } catch (err) {
      const errorMessage = err.response?.data?.message || 'Registration failed';
      setError(errorMessage);
      throw new Error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  // NEW Signup function for law firm registration
  const signup = async (formData) => {
    setLoading(true);
    setError(null);
    try {
      const res = await api.post('/auth/register', formData);
      localStorage.setItem('token', res.data.accessToken || res.data.token);
      setCurrentUser(res.data.user);
      return res.data.user; // Return user data
    } catch (err) {
      const errorMessage = err.response?.data?.message || 'Registration failed';
      setError(errorMessage);
      throw new Error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  // Logout function
  const logout = async () => {
    try {
      await api.post('/auth/logout');
    } catch (err) {
      console.error('Logout API call failed:', err);
    } finally {
      localStorage.removeItem('token');
      setCurrentUser(null);
      setLoading(false);
      navigate('/login');
    }
  };

  const value = {
    currentUser,
    token,
    loading,
    error,
    isAuthenticated,
    login,
    register,
    signup,
    logout,
    setError,
    setCurrentUser,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
