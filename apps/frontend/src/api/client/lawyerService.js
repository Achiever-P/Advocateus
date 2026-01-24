import api from '../../config/api';

class LawyerService {
  async getLawyers(filters = {}, search = '', page = 1, limit = 10) {
    try {
      const params = {
        ...filters,
        search: search.trim() || undefined,
        page: parseInt(page, 10),
        limit: parseInt(limit, 10),
      };
      const response = await api.get('/v1/lawyers', { params });
      return response.data || { lawyers: [], total: 0 };
    } catch (error) {
      console.error('API Error:', error);
      throw new Error(
        error.response?.data?.message || 'Failed to fetch lawyers'
      );
    }
  }

  async getLawyerById(id) {
    try {
      const response = await api.get(`/v1/lawyers/${id}`);
      return response.data;
    } catch (error) {
      throw this.handleError(error);
    }
  }

  async getLawyerReviews(lawyerId, page = 1, limit = 10) {
    try {
      const response = await api.get(`/v1/lawyers/${lawyerId}/reviews`, {
        params: { page, limit },
      });
      return response.data;
    } catch (error) {
      throw this.handleError(error);
    }
  }

  async submitReview(lawyerId, reviewData) {
    try {
      const response = await api.post(
        `/v1/lawyers/${lawyerId}/reviews`,
        reviewData
      );
      return response.data;
    } catch (error) {
      throw this.handleError(error);
    }
  }

  async getAvailableSlots(lawyerId, date) {
    try {
      const response = await api.get(`/v1/lawyers/${lawyerId}/availability`, {
        params: { date },
      });
      return response.data;
    } catch (error) {
      throw this.handleError(error);
    }
  }

  async bookAppointment(lawyerId, appointmentData) {
    try {
      const response = await api.post(
        `/v1/appointments/${lawyerId}`,
        appointmentData
      );
      return response.data;
    } catch (error) {
      throw this.handleError(error);
    }
  }

  async getUserAppointments(filters = {}) {
    try {
      const response = await api.get('/v1/appointments', { params: filters });
      return response.data;
    } catch (error) {
      throw this.handleError(error);
    }
  }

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

  async rescheduleAppointment(appointmentId, newSchedule) {
    try {
      const response = await api.put(
        `/v1/appointments/${appointmentId}/reschedule`,
        newSchedule
      );
      return response.data;
    } catch (error) {
      throw this.handleError(error);
    }
  }

  handleError(error) {
    console.error('API Error:', error);
    return new Error(
      error.response?.data?.message || 'An unexpected error occurred'
    );
  }
}

export default new LawyerService();
