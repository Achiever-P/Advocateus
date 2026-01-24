import api from '../../config/api';

export const fetchAppointment = async (appointmentId) => {
  const response = await api.get(`/appointments/${appointmentId}`);
  return response.data;
};

export const createOrder = async (lawyerId, amount, paymentMonth, clientId) => {
  const response = await api.post('/v1/payment/create-order', {
    lawyerId,
    amount,
    paymentMonth,
    clientId,
  });
  return response.data;
};

export const verifyPayment = async (verificationData) => {
  const response = await api.post('/v1/payment/verify', verificationData);
  return response.data;
};
