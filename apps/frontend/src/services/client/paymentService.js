import api from '../../config/api';

/**
 * Service for handling payment related API calls
 */
class PaymentService {
  /**
   * Create a payment intent for booking an appointment
   * @param {string} lawyerId - ID of the lawyer
   * @param {Object} appointmentData - Appointment details
   * @returns {Promise} - API response with payment intent data
   */
  async createPaymentIntent(lawyerId, appointmentData) {
    try {
      const response = await api.post('/payments/create-intent', {
        lawyerId,
        ...appointmentData,
      });
      return response.data;
    } catch (error) {
      throw this.handleError(error);
    }
  }

  /**
   * Confirm a payment
   * @param {string} paymentIntentId - Payment intent ID
   * @param {Object} paymentMethodData - Payment method details
   * @returns {Promise} - API response with payment confirmation
   */
  async confirmPayment(paymentIntentId, paymentMethodData) {
    try {
      const response = await api.post('/payments/confirm-payment', {
        paymentIntentId,
        paymentMethodData,
      });
      return response.data;
    } catch (error) {
      throw this.handleError(error);
    }
  }

  /**
   * Get payment history for the current user
   * @param {Object} params - Query parameters for filtering/pagination
   * @returns {Promise} - API response with payment history data
   */
  async getPaymentHistory(params = {}) {
    try {
      const response = await api.get('/payments/history', { params });
      return response.data;
    } catch (error) {
      throw this.handleError(error);
    }
  }

  /**
   * Get details of a specific payment
   * @param {string} paymentId - ID of the payment
   * @returns {Promise} - API response with payment details
   */
  async getPaymentDetails(paymentId) {
    try {
      const response = await api.get(`/payments/${paymentId}`);
      return response.data;
    } catch (error) {
      throw this.handleError(error);
    }
  }

  /**
   * Save a payment method for future use
   * @param {Object} paymentMethodData - Payment method details
   * @returns {Promise} - API response with saved payment method data
   */
  async savePaymentMethod(paymentMethodData) {
    try {
      const response = await api.post('/payments/methods', paymentMethodData);
      return response.data;
    } catch (error) {
      throw this.handleError(error);
    }
  }

  /**
   * Get saved payment methods for the current user
   * @returns {Promise} - API response with payment methods data
   */
  async getSavedPaymentMethods() {
    try {
      const response = await api.get('/payments/methods');
      return response.data;
    } catch (error) {
      throw this.handleError(error);
    }
  }

  /**
   * Delete a saved payment method
   * @param {string} paymentMethodId - ID of the payment method to delete
   * @returns {Promise} - API response
   */
  async deletePaymentMethod(paymentMethodId) {
    try {
      const response = await api.delete(`/payments/methods/${paymentMethodId}`);
      return response.data;
    } catch (error) {
      throw this.handleError(error);
    }
  }

  /**
   * Request a refund for a payment
   * @param {string} paymentId - ID of the payment
   * @param {Object} refundData - Refund details including reason
   * @returns {Promise} - API response with refund data
   */
  async requestRefund(paymentId, refundData) {
    try {
      const response = await api.post(
        `/payments/${paymentId}/refund`,
        refundData
      );
      return response.data;
    } catch (error) {
      throw this.handleError(error);
    }
  }

  /**
   * Download an invoice for a payment
   * @param {string} paymentId - ID of the payment
   * @returns {Promise} - API response with invoice data (blob)
   */
  async downloadInvoice(paymentId) {
    try {
      const response = await api.get(`/payments/${paymentId}/invoice`, {
        responseType: 'blob',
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

export default new PaymentService();
