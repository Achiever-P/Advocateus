import React from 'react';
import { loadRazorpay } from '../../utils/legal/razorpay';
import { createOrder, verifyPayment } from '../../services/legal/payment';

const Payment = ({ lawyerId, amount, caseId }) => {
  const handlePayment = async () => {
    const res = await loadRazorpay();
    if (!res) {
      alert('Razorpay SDK failed to load');
      return;
    }

    try {
      const { orderId, razorpayKey } = await createOrder(
        lawyerId,
        amount,
        caseId
      );

      const options = {
        key: razorpayKey,
        amount: amount * 100,
        currency: 'INR',
        name: 'Legal Services Payment',
        description: 'Payment for case #' + caseId,
        order_id: orderId,
        handler: async function (response) {
          const verifyRes = await verifyPayment({
            razorpayOrderId: response.razorpay_order_id,
            razorpayPaymentId: response.razorpay_payment_id,
            razorpaySignature: response.razorpay_signature,
          });

          alert(verifyRes.msg);
        },
        prefill: {
          name: 'Client Name',
          email: 'client@example.com',
          contact: '9999999999',
        },
        notes: { case_id: caseId },
        theme: { color: '#0f172a' },
      };

      const rzp = new window.Razorpay(options);
      rzp.open();
    } catch (err) {
      console.error('Payment failed:', err);
      alert('Something went wrong!');
    }
  };

  return (
    <div className="flex flex-col items-center justify-center p-6 rounded-2xl bg-white shadow-xl max-w-md mx-auto my-10">
      <h1 className="text-2xl font-semibold text-gray-800 mb-4">
        Pay ₹{amount}
      </h1>
      <button
        className="bg-blue-600 hover:bg-blue-700 text-white font-medium py-2 px-4 rounded-xl transition"
        onClick={handlePayment}
      >
        Pay Now
      </button>
    </div>
  );
};

export default Payment;
