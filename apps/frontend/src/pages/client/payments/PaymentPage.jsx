import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { FaArrowLeft } from 'react-icons/fa';
import { loadRazorpay } from '../../utils/razorpay';
import { createOrder, verifyPayment } from '../../services/api/payment';

const PaymentPage = () => {
  const { appointmentId } = useParams();
  const navigate = useNavigate();
  const [appointment, setAppointment] = useState(null);
  const [loading, setLoading] = useState(true);
  const [paid, setPaid] = useState(false);
  const [error, setError] = useState('');
  const [redirecting, setRedirecting] = useState(false);

  useEffect(() => {
    const fetchAppointment = async () => {
      try {
        const res = await fetch(`/api/appointments/${appointmentId}`);
        if (!res.ok) throw new Error('Appointment not found');
        const data = await res.json();
        setAppointment(data);
        setPaid(data.paid || false);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };
    fetchAppointment();
  }, [appointmentId]);

  useEffect(() => {
    if (paid) {
      setRedirecting(true);
      const timer = setTimeout(() => {
        navigate('/');
      }, 5000);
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
      const {
        orderId,
        razorpayKey,
        amount: orderAmount,
      } = await createOrder(
        appointment.lawyer,
        appointment.fee || 1000,
        appointmentId
      );

      const options = {
        key: razorpayKey,
        amount: orderAmount * 100,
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
        prefill: {
          name: appointment.clientName || 'Client',
          email: appointment.clientEmail || 'client@example.com',
          contact: appointment.clientPhone || '9999999999',
        },
        theme: { color: '#16a34a' },
      };

      const rzp = new window.Razorpay(options);
      rzp.open();
    } catch (err) {
      console.error(err);
      setError('Payment failed.');
    }

    setLoading(false);
  };

  if (loading)
    return (
      <div className="flex justify-center items-center min-h-screen bg-gray-50">
        <div className="text-center">
          <div className="loader mb-4"></div>
          <div className="text-xl font-semibold text-gray-700">
            Loading appointment...
          </div>
        </div>
      </div>
    );

  if (error)
    return <div className="p-10 text-center text-red-500 text-lg">{error}</div>;
  if (!appointment)
    return (
      <>
        <FaArrowLeft
          style={{ cursor: 'pointer', color: 'black', marginRight: '16px' }}
          onClick={() => window.history.back()}
        />
        <div className="p-10 text-center text-gray-500 text-lg">
          Appointment not found.
        </div>
      </>
    );

  return (
    <div className="flex justify-center items-center min-h-screen bg-gray-100 px-4 font-inter">
      <div className="bg-white rounded-xl shadow-2xl w-full max-w-2xl transition-all duration-500">
        <div className="flex justify-between items-center border-b p-6 relative">
          <h2 className="text-2xl font-bold text-gray-800 text-center w-full">
            Payment Summary
          </h2>
          {!paid && (
            <button
              onClick={handlePay}
              className="absolute right-6 bg-green-500 hover:bg-green-600 text-white font-medium py-2 px-5 rounded-lg shadow-md transition duration-300"
            >
              Pay Now
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 divide-y md:divide-x">
          <Item
            label="Prepared For:"
            value={appointment.clientName || 'Client'}
          />
          <Item label="Lawyer ID:" value={appointment.lawyer} />
          <Item
            label="Date:"
            value={new Date(appointment.preferredDate).toLocaleDateString()}
          />
          <Item label="Time:" value={appointment.preferredTime} />
          <Item
            label="Consultation Fee:"
            value={`₹${appointment.fee || 1000}`}
            highlight
          />
        </div>

        {paid && (
          <div className="p-6 text-green-600 font-semibold text-center text-xl">
            Payment Successful 🎉
            <br />
            Redirecting to home...
            {redirecting && (
              <div className="flex justify-center items-center mt-4">
                <div className="loader"></div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

const Item = ({ label, value, highlight }) => (
  <>
    <div className="p-4 bg-gray-50 text-gray-500 font-medium">{label}</div>
    <div
      className={`p-4 ${highlight ? 'font-bold text-green-600 text-lg' : 'font-semibold text-gray-800'}`}
    >
      {value}
    </div>
  </>
);

export default PaymentPage;
