import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { FaArrowLeft } from 'react-icons/fa';
import { loadRazorpay } from '../../../utils/client/razorpay';
import {
  createOrder,
  verifyPayment,
  fetchAppointment,
} from '../../../services/client/payment';

const PaymentPage = () => {
  const { appointmentId } = useParams();
  const navigate = useNavigate();
  const [appointment, setAppointment] = useState(null);
  const [loading, setLoading] = useState(true);
  const [paid, setPaid] = useState(false);
  const [error, setError] = useState('');
  const [redirecting, setRedirecting] = useState(false);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const data = await fetchAppointment(appointmentId);
        setAppointment(data);
        setPaid(data.paid || false);
      } catch {
        setError('Appointment not found');
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [appointmentId]);

  useEffect(() => {
    if (paid) {
      setRedirecting(true);
      const timer = setTimeout(() => navigate('/'), 5000);
      return () => clearTimeout(timer);
    }
  }, [paid, navigate]);

  const handlePay = async () => {
    setError('');
    setLoading(true);
    const razorpayLoaded = await loadRazorpay();
    if (!razorpayLoaded) {
      setError('Razorpay SDK failed to load.');
      setLoading(false);
      return;
    }
    try {
      const clientId = appointment.client || appointment.client_id;
      const lawyerId = appointment.lawyer || appointment.lawyer_id;
      const fee = appointment.fee || 1000;

      const { orderId, razorpayKey } = await createOrder(
        lawyerId,
        fee,
        appointmentId,
        clientId
      );

      const options = {
        key: razorpayKey,
        amount: fee * 100,
        currency: 'INR',
        name: 'AdvocateUs Payment',
        description: `Appointment Payment #${appointmentId}`,
        order_id: orderId,
        handler: async function (response) {
          try {
            await verifyPayment({
              razorpayOrderId: response.razorpay_order_id,
              razorpayPaymentId: response.razorpay_payment_id,
              razorpaySignature: response.razorpay_signature,
            });
            setPaid(true);
          } catch (err) {
            setError('Payment verification failed.');
          }
        },
        theme: { color: '#16a34a' },
      };
      const rzp = new window.Razorpay(options);
      rzp.open();
    } catch {
      setError('Payment failed.');
    }
    setLoading(false);
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-screen bg-gray-100">
        <div className="text-xl font-semibold text-gray-700">
          Loading appointment...
        </div>
      </div>
    );
  }

  if (error)
    return <div className="p-10 text-center text-red-500 text-lg">{error}</div>;
  if (!appointment)
    return (
      <div className="p-10 text-center text-gray-500 text-lg">
        Appointment not found.
      </div>
    );

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-100 to-blue-50 flex justify-center items-center p-6">
      <div className="bg-white shadow-2xl rounded-xl w-full max-w-3xl p-8 border border-blue-200">
        <div className="mb-8 border-b pb-6">
          <FaArrowLeft
            style={{ cursor: 'pointer', color: 'black', marginRight: '16px' }}
            onClick={() => window.history.back()}
          />
          <h2 className="text-3xl font-bold text-blue-700 text-center">
            Appointment Invoice
          </h2>
          <p className="text-center text-gray-600 mt-2">
            Please review your payment details carefully before proceeding.
          </p>
        </div>

        <div className="space-y-4">
          <SectionHeader text="Invoice Details" />
          <InfoRow
            label="Prepared For"
            value={appointment.clientName || 'Client'}
          />
          <InfoRow
            label="Lawyer ID"
            value={appointment.lawyer || appointment.lawyer_id}
          />
          <InfoRow
            label="Date"
            value={
              appointment.preferredDate
                ? new Date(appointment.preferredDate).toLocaleDateString()
                : 'N/A'
            }
          />
          <InfoRow label="Time" value={appointment.preferredTime || 'N/A'} />
          <InfoRow label="Mode" value={appointment.mode || 'N/A'} />

          <div className="flex justify-between items-center p-4 bg-gradient-to-r from-green-100 to-green-50 border border-green-400 rounded-lg">
            <span className="text-xl font-semibold text-gray-700">
              Total Amount:
            </span>
            <span className="text-2xl font-bold text-green-700">
              ₹{appointment.fee || 1000}
            </span>
          </div>
        </div>

        <div className="flex justify-center mt-10">
          {!paid && (
            <button
              onClick={handlePay}
              className="bg-green-600 hover:bg-green-700 text-white font-semibold text-lg py-3 px-20 rounded-full shadow-lg transition duration-300"
            >
              Pay Now
            </button>
          )}
        </div>

        {paid && (
          <div className="p-6 text-green-600 font-semibold text-center text-xl">
            Payment Successful 🎉
            <br />
            Redirecting to home...
          </div>
        )}
      </div>
    </div>
  );
};

const InfoRow = ({ label, value }) => (
  <div className="flex justify-between px-5 py-3 bg-white border border-gray-200 rounded-lg shadow-sm">
    <span className="font-medium text-gray-600">{label}</span>
    <span className="font-semibold text-gray-800">{value}</span>
  </div>
);

const SectionHeader = ({ text }) => (
  <div className="text-lg font-semibold text-blue-600 mb-2 border-l-4 pl-3 border-blue-500">
    {text}
  </div>
);

export default PaymentPage;
