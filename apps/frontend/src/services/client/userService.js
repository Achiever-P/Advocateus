import api from '../../config/api';
import EncryptionService from '../../utils/client/encryption';

/**
 * Service for handling user related API calls
 */
class UserService {
  /**
   * Get user profile
   * @returns {Promise} - API response with user profile data
   */
  async getProfile() {
    try {
      const response = await api.get('/users/profile');
      return response.data;
    } catch (error) {
      throw this.handleError(error);
    }
  }

  /**
   * Update user profile
   * @param {Object} profileData - Updated profile data
   * @returns {Promise} - API response with updated user profile data
   */
  async updateProfile(userId, userData) {
    try {
      // Encrypt sensitive data before sending
      const sensitiveFields = [
        'aadharNumber',
        'panNumber',
        'address',
        'phoneNumber',
      ];
      const encryptedData = { ...userData };

      for (const field of sensitiveFields) {
        if (userData[field]) {
          encryptedData[field] = EncryptionService.encrypt(userData[field]);
        }
      }

      const response = await api.put(`/users/${userId}`, encryptedData);
      return response.data;
    } catch (error) {
      throw this.handleError(error);
    }
  }

  /**
   * Upload profile picture
   * @param {FormData} formData - FormData containing the profile picture file
   * @returns {Promise} - API response
   */
  async uploadProfilePicture(formData) {
    try {
      const response = await api.post('/users/profile-picture', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });
      return response.data;
    } catch (error) {
      throw this.handleError(error);
    }
  }

  /**
   * Get user notifications
   * @param {Object} params - Query parameters for filtering/pagination
   * @returns {Promise} - API response with notifications data
   */
  async getNotifications(params) {
    try {
      const response = await api.get('/users/notifications', { params });
      return response.data;
    } catch (error) {
      throw this.handleError(error);
    }
  }

  /**
   * Mark a notification as read
   * @param {string} notificationId - ID of the notification
   * @returns {Promise} - API response
   */
  async markNotificationRead(notificationId) {
    try {
      const response = await api.put(
        `/users/notifications/${notificationId}/read`
      );
      return response.data;
    } catch (error) {
      throw this.handleError(error);
    }
  }

  /**
   * Mark all notifications as read
   * @returns {Promise} - API response
   */
  async markAllNotificationsRead() {
    try {
      const response = await api.put('/users/notifications/read-all');
      return response.data;
    } catch (error) {
      throw this.handleError(error);
    }
  }

  /**
   * Delete a notification
   * @param {string} notificationId - ID of the notification
   * @returns {Promise} - API response
   */
  async deleteNotification(notificationId) {
    try {
      const response = await api.delete(
        `/users/notifications/${notificationId}`
      );
      return response.data;
    } catch (error) {
      throw this.handleError(error);
    }
  }

  async uploadIdProof(userId, file) {
    try {
      // Encrypt file before upload
      const encryptedFile = await EncryptionService.encryptFile(file);

      const formData = new FormData();
      formData.append('idProof', encryptedFile, file.name);

      const response = await api.post(`/users/${userId}/id-proof`, formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });
      return response.data;
    } catch (error) {
      throw this.handleError(error);
    }
  }

  async getIdProof(userId) {
    try {
      const response = await api.get(`/users/${userId}/id-proof`, {
        responseType: 'blob',
      });

      // Decrypt the file before returning
      const decryptedFile = await EncryptionService.decryptFile(response.data);
      return decryptedFile;
    } catch (error) {
      throw this.handleError(error);
    }
  }

  async getUserProfile(userId) {
    try {
      const response = await api.get(`/users/${userId}`);
      const userData = response.data;

      // Decrypt sensitive data
      const sensitiveFields = [
        'aadharNumber',
        'panNumber',
        'address',
        'phoneNumber',
      ];
      for (const field of sensitiveFields) {
        if (userData[field]) {
          userData[field] = EncryptionService.decrypt(userData[field]);
        }
      }

      return userData;
    } catch (error) {
      throw this.handleError(error);
    }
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
}

export default new UserService();
