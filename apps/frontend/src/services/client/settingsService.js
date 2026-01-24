import api from '../../config/api';

/**
 * Service for handling settings related API calls
 */
class SettingsService {
  /**
   * Get user settings
   * @returns {Promise} - API response with settings data
   */
  async getSettings() {
    try {
      const response = await api.get('/settings');
      return response.data;
    } catch (error) {
      throw this.handleError(error);
    }
  }

  /**
   * Update user settings
   * @param {Object} settingsData - Updated settings data
   * @returns {Promise} - API response with updated settings data
   */
  async updateSettings(settingsData) {
    try {
      const response = await api.put('/settings', settingsData);
      return response.data;
    } catch (error) {
      throw this.handleError(error);
    }
  }

  /**
   * Update notification preferences
   * @param {Object} preferencesData - Updated notification preferences
   * @returns {Promise} - API response
   */
  async updateNotificationPreferences(preferencesData) {
    try {
      const response = await api.put(
        '/settings/notifications',
        preferencesData
      );
      return response.data;
    } catch (error) {
      throw this.handleError(error);
    }
  }

  /**
   * Update privacy settings
   * @param {Object} privacyData - Updated privacy settings
   * @returns {Promise} - API response
   */
  async updatePrivacySettings(privacyData) {
    try {
      const response = await api.put('/settings/privacy', privacyData);
      return response.data;
    } catch (error) {
      throw this.handleError(error);
    }
  }

  /**
   * Delete user account
   * @param {Object} confirmationData - Confirmation data for deletion
   * @returns {Promise} - API response
   */
  async deleteAccount(confirmationData) {
    try {
      const response = await api.post(
        '/settings/delete-account',
        confirmationData
      );
      return response.data;
    } catch (error) {
      throw this.handleError(error);
    }
  }

  /**
   * Export user data
   * @returns {Promise} - API response with data (blob)
   */
  async exportData() {
    try {
      const response = await api.get('/settings/export-data');
      return response.data;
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

export default new SettingsService();
