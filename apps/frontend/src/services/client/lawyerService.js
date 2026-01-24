import api from '../../config/api';

/**
 * Service for handling lawyer related API calls
 */
class LawyerService {
  /**
   * Get all lawyers with optional filters
   * @param {Object} filters - Filter parameters for lawyers
   * @returns {Promise} - API response with lawyers data
   */
  async getLawyers(filters = {}) {
    try {
      // Primary: client route
      try {
        const response = await api.get('/lawyers', { params: filters });
        const data = response.data;
        if (Array.isArray(data)) return { lawyers: data, total: data.length };
        if (data && typeof data === 'object')
          return {
            lawyers: data.lawyers || [],
            total: data.total || data.lawyers?.length || 0,
          };
        return { lawyers: [], total: 0 };
      } catch (primaryError) {
        // Fallback: v1 legal route (requires auth)
        const fallback = await api.get('/v1/lawyers', { params: filters });
        const fdata = fallback.data;
        if (Array.isArray(fdata))
          return { lawyers: fdata, total: fdata.length };
        if (fdata && typeof fdata === 'object')
          return {
            lawyers: fdata.lawyers || [],
            total: fdata.total || fdata.lawyers?.length || 0,
          };
        return { lawyers: [], total: 0 };
      }
    } catch (error) {
      throw this.handleError(error);
    }
  }

  /**
   * Get details of a specific lawyer
   * @param {string} id - ID of the lawyer
   * @returns {Promise} - API response with lawyer data
   */
  async getLawyerById(id) {
    try {
      const response = await api.get(`/lawyers/${id}`);
      return response.data;
    } catch (error) {
      throw this.handleError(error);
    }
  }

  /**
   * Get lawyer reviews
   * @param {string} lawyerId - ID of the lawyer
   * @param {number} page - Page number for pagination
   * @param {number} limit - Number of reviews per page
   * @returns {Promise} - API response with reviews data
   */
  async getLawyerReviews(lawyerId, page = 1, limit = 10) {
    try {
      const response = await api.get(`/lawyers/${lawyerId}/reviews`, {
        params: { page, limit },
      });
      return response.data;
    } catch (error) {
      throw this.handleError(error);
    }
  }

  /**
   * Submit a review for a lawyer
   * @param {string} lawyerId - ID of the lawyer
   * @param {Object} reviewData - Review data including rating and comment
   * @returns {Promise} - API response with submitted review data
   */
  async submitReview(lawyerId, reviewData) {
    try {
      const response = await api.post(
        `/lawyers/${lawyerId}/reviews`,
        reviewData
      );
      return response.data;
    } catch (error) {
      throw this.handleError(error);
    }
  }

  /**
   * Get available time slots for a lawyer on a specific date
   * @param {string} lawyerId - ID of the lawyer
   * @param {string} date - Date in YYYY-MM-DD format
   * @returns {Promise} - API response with available slots
   */
  async getAvailableSlots(lawyerId, date) {
    try {
      // CORRECTED: Changed URL to point to the correct v1 availability route
      const response = await api.get(`/v1/availability/${lawyerId}`, {
        params: { date },
      });
      return response.data;
    } catch (error) {
      throw this.handleError(error);
    }
  }

  /**
   * Book an appointment with a lawyer
   * @param {Object} appointmentData - Appointment details
   * @returns {Promise} - API response with booked appointment data
   */
  async bookAppointment(appointmentData) {
    try {
      // CORRECTED: Changed signature and URL to point to the correct v1 booking route
      const response = await api.post(`/v1/appointments/book`, appointmentData);
      return response.data;
    } catch (error) {
      throw this.handleError(error);
    }
  }

  /**
   * Get all appointments for the current user
   * @param {Object} filters - Filter parameters for appointments
   * @returns {Promise} - API response with appointments data
   */
  async getUserAppointments(filters = {}) {
    try {
      const response = await api.get('/v1/appointments', { params: filters });
      return response.data;
    } catch (error) {
      throw this.handleError(error);
    }
  }

  /**
   * Cancel an appointment
   * @param {string} appointmentId - ID of the appointment to cancel
   * @returns {Promise} - API response
   */
  async cancelAppointment(appointmentId) {
    try {
      const response = await api.put(
        `/v1/appointments/${appointmentId}/cancel`
      );
      return response.data;
    } catch (error) {
      throw this.handleError(error);
    }
  }

  /**
   * Reschedule an appointment
   * @param {string} appointmentId - ID of the appointment
   * @param {Object} newSchedule - New appointment details
   * @returns {Promise} - API response with updated appointment data
   */
  async rescheduleAppointment(appointmentId, newSchedule) {
    try {
      const response = await api.put(
        `/appointments/${appointmentId}/reschedule`,
        newSchedule
      );
      return response.data;
    } catch (error) {
      throw this.handleError(error);
    }
  }

  /**
   * Search lawyers by name, specialization, location, etc.
   * @param {string} query - Search query
   * @param {Object} filters - Additional filters
   * @returns {Promise} - API response with search results
   */
  async searchLawyers(query, filters = {}) {
    try {
      const response = await api.get('/lawyers/search', {
        params: { query, ...filters },
      });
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

export default new LawyerService();
