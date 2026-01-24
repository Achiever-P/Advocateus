import React, { createContext, useState, useEffect, useContext } from 'react';
import { useAuth } from './AuthContext'; // Import useAuth to get auth state and the api instance

export const UserProfileContext = createContext();

export const useUserProfile = () => {
  const context = useContext(UserProfileContext);
  if (!context) {
    throw new Error('useUserProfile must be used within a UserProfileProvider');
  }
  return context;
};

export const UserProfileProvider = ({ children }) => {
  const [userProfile, setUserProfile] = useState(null);
  const [profileLoading, setProfileLoading] = useState(true);
  const [profileError, setProfileError] = useState('');

  const { currentUser, isAuthenticated, api } = useAuth(); // Get auth state and the api instance from useAuth

  // Effect to fetch user profile when authenticated
  useEffect(() => {
    const fetchProfile = async () => {
      if (isAuthenticated && currentUser) {
        setProfileLoading(true);
        setProfileError('');
        try {
          // Use the api instance from useAuth
          const response = await api.get('/auth/me'); // Updated endpoint
          setUserProfile(response.data.user); // Assuming backend returns user data under 'user' key
        } catch (err) {
          console.error('Failed to fetch user profile:', err);
          console.error('User profile fetch error details:', err);
          setProfileError(
            err.response?.data?.message || 'Failed to load profile'
          );
          setUserProfile(null); // Clear profile on error
        } finally {
          setProfileLoading(false);
        }
      } else {
        // Clear profile if not authenticated
        setUserProfile(null);
        setProfileLoading(false);
        setProfileError('');
      }
    };

    fetchProfile();
  }, [isAuthenticated, currentUser, api]); // Re-run effect when auth status or current user changes

  const updateUserProfile = async (updatedData) => {
    setProfileLoading(true);
    setProfileError('');
    try {
      // Use the api instance from useAuth
      const response = await api.put('/users/profile', updatedData); // Use the correct endpoint if different
      setUserProfile(response.data.user); // Update state with the latest data from backend
      return { success: true, user: response.data.user };
    } catch (err) {
      console.error('Failed to update user profile:', err);
      const errorMessage =
        err.response?.data?.message || 'Failed to update profile';
      setProfileError(errorMessage);
      return { success: false, message: errorMessage };
    } finally {
      setProfileLoading(false);
    }
  };

  const value = {
    userProfile,
    profileLoading,
    profileError,
    updateUserProfile,
  };

  return (
    <UserProfileContext.Provider value={value}>
      {children}
    </UserProfileContext.Provider>
  );
};

export default UserProfileProvider;
