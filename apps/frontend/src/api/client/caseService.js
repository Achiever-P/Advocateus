import api from '../../config/api';

/**
 * Service for handling legal case related API calls
 */
class CaseService {
  /**
   * Get all cases for the current user
   * @returns {Promise} - API response with cases data
   */
  async getUserCases() {
    try {
      const response = await api.get('/cases');
      return response.data;
    } catch (error) {
      throw this.handleError(error);
    }
  }

  /**
   * Get all courts
   * @returns {Promise} - API response with courts data
   */
  async getAllCourts() {
    try {
      const response = await api.get('/courts');
      return response.data;
    } catch (error) {
      throw this.handleError(error);
    }
  }

  /**
   * Get court by ID
   * @param {string} id - ID of the court
   * @returns {Promise} - API response with court data
   */
  async getCourtById(id) {
    try {
      const response = await api.get(`/courts/${id}`);
      return response.data;
    } catch (error) {
      throw this.handleError(error);
    }
  }

  /**
   * Get details of a specific case
   * @param {string} caseId - ID of the case
   * @returns {Promise} - API response with case details
   */
  async getCaseDetails(caseId) {
    try {
      const response = await api.get(`/cases/${caseId}`);
      return response.data;
    } catch (error) {
      throw this.handleError(error);
    }
  }

  /**
   * Create a new case
   * @param {Object} caseData - Case information
   * @returns {Promise} - API response with created case
   */
  async createCase(caseData) {
    try {
      const response = await api.post('/cases', caseData);
      return response.data;
    } catch (error) {
      throw this.handleError(error);
    }
  }

  /**
   * Update an existing case
   * @param {string} caseId - ID of the case
   * @param {Object} caseData - Updated case information
   * @returns {Promise} - API response with updated case
   */
  async updateCase(caseId, caseData) {
    try {
      const response = await api.put(`/cases/${caseId}`, caseData);
      return response.data;
    } catch (error) {
      throw this.handleError(error);
    }
  }

  /**
   * Delete a case
   * @param {string} caseId - ID of the case to delete
   * @returns {Promise} - API response
   */
  async deleteCase(caseId) {
    try {
      const response = await api.delete(`/cases/${caseId}`);
      return response.data;
    } catch (error) {
      throw this.handleError(error);
    }
  }

  /**
   * Add a document to a case
   * @param {string} caseId - ID of the case
   * @param {FormData} formData - Form data containing document file
   * @returns {Promise} - API response with document data
   */
  async addCaseDocument(caseId, formData) {
    try {
      const response = await api.post(`/cases/${caseId}/documents`, formData, {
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
   * Get all documents for a case
   * @param {string} caseId - ID of the case
   * @returns {Promise} - API response with documents data
   */
  async getCaseDocuments(caseId) {
    try {
      const response = await api.get(`/cases/${caseId}/documents`);
      return response.data;
    } catch (error) {
      throw this.handleError(error);
    }
  }

  /**
   * Get cause list data
   * @param {Object} filters - Filter parameters for cause list
   * @returns {Promise} - API response with cause list data
   */
  async getCauseList(filters = {}) {
    try {
      const response = await api.get('/cause-list', { params: filters });
      return response.data;
    } catch (error) {
      throw this.handleError(error);
    }
  }

  /**
   * Search case by case number
   * @param {string} caseNumber - Case number
   * @returns {Promise} - API response with search results
   */
  async searchCaseByCaseNo(caseNumber) {
    try {
      const response = await api.get('/courts/search', {
        params: { caseNumber },
      });
      return response.data;
    } catch (error) {
      throw this.handleError(error);
    }
  }

  /**
   * Search case by party name
   * @param {string} partyName - Party name
   * @returns {Promise} - API response with search results
   */
  async searchCaseByPartyName(partyName) {
    try {
      const response = await api.get('/courts/search', {
        params: { partyName },
      });
      return response.data;
    } catch (error) {
      throw this.handleError(error);
    }
  }

  /**
   * Get case status
   * @param {string} caseId - Case ID
   * @returns {Promise} - API response with case status
   */
  async getCaseStatus(caseId) {
    try {
      const response = await api.get(`/courts/case/${caseId}/status`);
      return response.data;
    } catch (error) {
      throw this.handleError(error);
    }
  }

  /**
   * Get case history
   * @param {string} caseId - Case ID
   * @returns {Promise} - API response with case history
   */
  async getCaseHistory(caseId) {
    try {
      const response = await api.get(`/courts/case/${caseId}/history`);
      return response.data;
    } catch (error) {
      throw this.handleError(error);
    }
  }

  /**
   * Track a case
   * @param {string} caseId - Case ID
   * @returns {Promise} - API response
   */
  async trackCase(caseId) {
    try {
      const response = await api.post(`/courts/case/${caseId}/track`);
      return response.data;
    } catch (error) {
      throw this.handleError(error);
    }
  }

  /**
   * Untrack a case
   * @param {string} caseId - Case ID
   * @returns {Promise} - API response
   */
  async untrackCase(caseId) {
    try {
      const response = await api.delete(`/courts/case/${caseId}/track`);
      return response.data;
    } catch (error) {
      throw this.handleError(error);
    }
  }

  /**
   * Get tracked cases for the current user
   * @returns {Promise} - API response with tracked cases data
   */
  async getTrackedCases() {
    try {
      const response = await api.get('/courts/tracked-cases');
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

export default new CaseService();
