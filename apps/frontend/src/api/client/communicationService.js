import api from '../../config/api';

/**
 * Service for handling communication related API calls
 */
class CommunicationService {
  /**
   * Get all chats for the current user
   * @returns {Promise} - API response with chat list
   */
  async getChats() {
    try {
      const response = await api.get('/communication/chats');
      return response.data;
    } catch (error) {
      throw this.handleError(error);
    }
  }

  /**
   * Get chat by ID
   * @param {string} chatId - ID of the chat
   * @returns {Promise} - API response with chat data
   */
  async getChatById(chatId) {
    try {
      const response = await api.get(`/communication/chats/${chatId}`);
      return response.data;
    } catch (error) {
      throw this.handleError(error);
    }
  }

  /**
   * Get messages for a chat
   * @param {string} chatId - ID of the chat
   * @param {Object} params - Query parameters (e.g., for pagination)
   * @returns {Promise} - API response with messages data
   */
  async getMessages(chatId, params) {
    try {
      const response = await api.get(
        `/communication/chats/${chatId}/messages`,
        { params }
      );
      return response.data;
    } catch (error) {
      throw this.handleError(error);
    }
  }

  /**
   * Send a message to a chat
   * @param {string} chatId - ID of the chat
   * @param {Object} messageData - Message details
   * @returns {Promise} - API response with new message data
   */
  async sendMessage(chatId, messageData) {
    try {
      const response = await api.post(
        `/communication/chats/${chatId}/messages`,
        messageData
      );
      return response.data;
    } catch (error) {
      throw this.handleError(error);
    }
  }

  /**
   * Upload an attachment to a chat
   * @param {string} chatId - ID of the chat
   * @param {FormData} formData - FormData containing the attachment
   * @returns {Promise} - API response with attachment data
   */
  async uploadAttachment(chatId, formData) {
    try {
      const response = await api.post(
        `/communication/chats/${chatId}/attachments`,
        formData,
        {
          headers: {
            'Content-Type': 'multipart/form-data',
          },
        }
      );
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

export default new CommunicationService();
