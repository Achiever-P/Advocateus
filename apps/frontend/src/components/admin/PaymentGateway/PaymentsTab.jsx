// src/components/PaymentTab.jsx
import { useState } from 'react';
import { createOrder, verifyPayment } from '../../../services/legal/payment';
import { loadRazorpay } from '../../../utils/legal/razorpay';

const containerStyle = {
  maxWidth: '900px',
  margin: '40px auto',
  padding: '2.5rem 3.5rem',
  background: '#f8fafd',
  borderRadius: '18px',
  boxShadow: '0 4px 24px rgba(0,0,0,0.07)',
  width: '100%',
  boxSizing: 'border-box',
};
const formStyle = {
  width: '100%',
  display: 'flex',
  flexDirection: 'column',
  gap: '28px',
};
const fieldStyle = {
  display: 'flex',
  flexDirection: 'column',
  gap: '8px',
};
const labelStyle = {
  fontWeight: 600,
  fontSize: '1.05rem',
  marginBottom: '4px',
};
const inputStyle = {
  padding: '12px 16px',
  borderRadius: '8px',
  border: '1px solid #d1d5db',
  fontSize: '16px',
  width: '100%',
  boxSizing: 'border-box',
};
const buttonStyle = {
  background: 'linear-gradient(90deg, #2563eb 0%, #1e40af 100%)',
  color: '#fff',
  fontWeight: 700,
  fontSize: '18px',
  border: 'none',
  borderRadius: '8px',
  padding: '14px 44px',
  cursor: 'pointer',
  margin: '0 auto',
  display: 'block',
  marginTop: '12px',
  boxShadow: '0 2px 8px rgba(37,99,235,0.08)',
  letterSpacing: '0.5px',
};
const titleStyle = {
  fontSize: '2.1rem',
  fontWeight: 700,
  marginBottom: '32px',
  textAlign: 'center',
  display: 'flex',
  alignItems: 'center',
  gap: '12px',
  justifyContent: 'center',
};

export default function PaymentsTab({ lawyerId, clientId }) {
  const [month, setMonth] = useState('');
  const [amount, setAmount] = useState('');
  const [loading, setLoading] = useState(false);

  const handlePay = async (e) => {
    e.preventDefault();
    if (!month) {
      alert('Please enter a payment month');
      return;
    }
    if (!amount) {
      alert('Please enter an amount');
      return;
    }

    setLoading(true);
    try {
      // 1) Create order on your backend, now passing month
      const {
        orderId,
        amount: amt,
        razorpayKey,
      } = await createOrder(lawyerId, Number(amount), month, clientId);

      // 2) Load Razorpay's script
      const ok = await loadRazorpay();
      if (!ok) throw new Error('Razorpay SDK failed to load');

      // 3) Open the checkout widget
      const options = {
        key: razorpayKey,
        amount: amt * 100,
        currency: 'INR',
        name: 'Your Firm Name',
        description: `Salary payout for ${month}`,
        order_id: orderId,
        handler: async (resp) => {
          try {
            // include paymentMonth here for verification
            await verifyPayment({
              razorpay_order_id: orderId,
              razorpay_payment_id: resp.razorpay_payment_id,
              razorpay_signature: resp.razorpay_signature,
              paymentMonth: month,
            });
            alert('Payment successful!');
          } catch (err) {
            console.error(err);
            alert('Payment verification failed');
          }
        },
        theme: { color: '#1a365d' },
      };
      new window.Razorpay(options).open();
    } catch (err) {
      console.error(err);
      alert(err.message || 'Could not initiate payment');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={containerStyle}>
      <div style={titleStyle}>
        <span role="img" aria-label="payment">
          💳
        </span>{' '}
        Add Payment
      </div>
      <form style={formStyle} onSubmit={handlePay}>
        <div style={fieldStyle}>
          <label style={labelStyle}>Payment Month</label>
          <input
            style={inputStyle}
            type="month"
            value={month}
            onChange={(e) => setMonth(e.target.value)}
            required
          />
        </div>
        <div style={fieldStyle}>
          <label style={labelStyle}>Amount (INR)</label>
          <input
            style={inputStyle}
            type="number"
            value={amount}
            placeholder="e.g. 12000"
            onChange={(e) => setAmount(e.target.value)}
          />
        </div>
        <button type="submit" style={buttonStyle} disabled={loading}>
          {loading ? 'Processing…' : 'Add Payment'}
        </button>
      </form>
    </div>
  );
}
