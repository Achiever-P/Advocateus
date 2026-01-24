// frontend/src/services/api/payment.js

import axios from 'axios';

// Create order API
export const createOrder = async (lawyerId, amount, caseId, clientId) => {
  const response = await axios.post(
    'http://localhost:5001/payment/create-order',
    {
      lawyerId,
      appointmentId: caseId, // correctly pass appointmentId
      clientId,
      amount,
      currency: 'INR',
    }
  );
  return response.data;
};

// Verify payment API
export const verifyPayment = async (verificationData) => {
  const response = await axios.post('/payment/verify', verificationData);
  return response.data;
};
