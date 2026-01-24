import api from '../../config/api';

// const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api'; // Removed

/**
 * Service for handling document related API calls
 */
class DocumentService {
  /**
   * Get all documents for the current user
   * @param {Object} params - Query parameters for filtering/pagination
   * @returns {Promise} - API response with documents data
   */
  async getAllDocuments(params = {}) {
    try {
      const response = await api.get('/documents', { params }); // Use imported api instance with relative path
      return response.data;
    } catch (error) {
      throw this.handleError(error);
    }
  }

  /**
   * Get details of a specific document
   * @param {string} id - ID of the document
   * @returns {Promise} - API response with document data
   */
  async getDocumentById(id) {
    try {
      const response = await api.get(`/documents/${id}`); // Use imported api instance with relative path
      return response.data;
    } catch (error) {
      throw this.handleError(error);
    }
  }

  /**
   * Upload a new document
   * @param {FormData} formData - FormData containing the document file and metadata
   * @returns {Promise} - API response with new document data
   */
  async uploadDocument(formData) {
    try {
      const response = await api.post('/documents', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      }); // Use imported api instance with relative path
      return response.data;
    } catch (error) {
      throw this.handleError(error);
    }
  }

  /**
   * Update an existing document
   * @param {string} id - ID of the document
   * @param {Object} documentData - Updated document data
   * @returns {Promise} - API response with updated document data
   */
  async updateDocument(id, documentData) {
    try {
      const response = await api.put(`/documents/${id}`, documentData); // Use imported api instance with relative path
      return response.data;
    } catch (error) {
      throw this.handleError(error);
    }
  }

  /**
   * Delete a document
   * @param {string} id - ID of the document
   * @returns {Promise} - API response
   */
  async deleteDocument(id) {
    try {
      const response = await api.delete(`/documents/${id}`); // Use imported api instance with relative path
      return response.data;
    } catch (error) {
      throw this.handleError(error);
    }
  }

  /**
   * Share a document with users
   * @param {string} id - ID of the document
   * @param {Object} sharingData - Data about who to share with
   * @returns {Promise} - API response
   */
  async shareDocument(id, sharingData) {
    try {
      const response = await api.post(`/documents/${id}/share`, sharingData); // Use imported api instance
      return response.data;
    } catch (error) {
      throw this.handleError(error);
    }
  }

  /**
   * Revoke access to a document for a user
   * @param {string} id - ID of the document
   * @param {string} userId - ID of the user whose access to revoke
   * @returns {Promise} - API response
   */
  async revokeAccess(id, userId) {
    try {
      const response = await api.delete(`/documents/${id}/share/${userId}`); // Use imported api instance
      return response.data;
    } catch (error) {
      throw this.handleError(error);
    }
  }

  /**
   * Get documents shared with the current user
   * @param {Object} params - Query parameters for filtering/pagination
   * @returns {Promise} - API response with documents data
   */
  async getSharedWithMe(params = {}) {
    try {
      const response = await api.get('/documents/shared-with-me', { params }); // Use imported api instance
      return response.data;
    } catch (error) {
      throw this.handleError(error);
    }
  }

  /**
   * Download a document
   * @param {string} id - ID of the document
   * @returns {Promise} - API response with document data (blob)
   */
  async downloadDocument(id) {
    try {
      const response = await api.get(`/documents/${id}/download`, {
        responseType: 'blob',
      }); // Use imported api instance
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

export default new DocumentService();
