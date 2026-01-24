import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';

const Payment = () => {
  const [amount, setAmount] = useState(1000);
  const [paymentMethod, setPaymentMethod] = useState('razorpay');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [stripe, setStripe] = useState(null);
  const [cardElement, setCardElement] = useState(null);
  const [cardComplete, setCardComplete] = useState(false);
  const navigate = useNavigate();

  // Load Stripe.js only when Stripe is selected
  useEffect(() => {
    if (paymentMethod === 'stripe' && !window.Stripe) {
      const script = document.createElement('script');
      script.src = 'https://js.stripe.com/v3/';
      script.async = true;
      script.onload = () => {
        const stripeInstance = window.Stripe(
          process.env.REACT_APP_STRIPE_PUBLIC_KEY
        );
        setStripe(stripeInstance);

        // Create Card Element with better styling
        const elements = stripeInstance.elements();
        const card = elements.create('card', {
          style: {
            base: {
              fontSize: '16px',
              color: '#32325d',
              '::placeholder': {
                color: '#aab7c4',
              },
            },
            invalid: {
              color: '#fa755a',
              iconColor: '#fa755a',
            },
          },
        });

        card.mount('#card-element');
        card.on('change', (event) => {
          setCardComplete(event.complete);
          if (event.error) {
            setError(event.error.message);
          } else {
            setError(null);
          }
        });
        setCardElement(card);
      };
      document.body.appendChild(script);

      return () => {
        document.body.removeChild(script);
        if (cardElement) {
          cardElement.unmount();
        }
      };
    }
  }, [paymentMethod]);

  const handleRazorpayPayment = async () => {
    if (amount <= 0) {
      setError('Please enter a valid amount');
      return;
    }

    setLoading(true);
    setError(null);
    try {
      const { data: order } = await axios.post(
        '/api/payments/create-razorpay-order',
        {
          amount,
          currency: 'INR',
          receipt: 'lawyer_consultation_001',
        }
      );

      const options = {
        key: process.env.REACT_APP_RAZORPAY_KEY_ID,
        amount: order.amount,
        currency: order.currency,
        name: 'Lawyer Consultation',
        description: 'Professional legal services',
        order_id: order.id,
        image: 'https://your-logo-url.com/logo.png', // Add your logo
        handler: async (response) => {
          const { data } = await axios.post('/api/payments/verify-razorpay', {
            order_id: response.razorpay_order_id,
            payment_id: response.razorpay_payment_id,
            signature: response.razorpay_signature,
          });
          if (data.success) {
            navigate('/success', {
              state: {
                paymentId: response.razorpay_payment_id,
                amount: amount,
                currency: 'INR',
              },
            });
          } else {
            setError('Payment verification failed');
          }
        },
        prefill: {
          name: 'Customer Name', // You can prefill customer details if available
          email: 'customer@example.com',
          contact: '+919876543210',
        },
        notes: {
          service: 'Legal Consultation',
        },
        theme: {
          color: '#4f46e5',
        },
      };
      const rzp = new window.Razorpay(options);
      rzp.on('payment.failed', (response) => {
        setError(`Payment failed: ${response.error.description}`);
      });
      rzp.open();
    } catch (err) {
      setError(
        err.response?.data?.error || 'Payment failed. Please try again.'
      );
    } finally {
      setLoading(false);
    }
  };

  const handleStripePayment = async () => {
    if (!stripe || !cardElement) {
      setError('Payment system is not ready. Please try again.');
      return;
    }

    if (!cardComplete) {
      setError('Please complete your card details');
      return;
    }

    if (amount <= 0) {
      setError('Please enter a valid amount');
      return;
    }

    setLoading(true);
    setError(null);
    try {
      const { data } = await axios.post('/api/payments/create-stripe-payment', {
        amount: amount * 100, // Stripe expects amount in cents
        currency: 'usd',
      });

      const { error: stripeError, paymentIntent } =
        await stripe.confirmCardPayment(data.clientSecret, {
          payment_method: {
            card: cardElement,
          },
        });

      if (stripeError) throw stripeError;
      if (paymentIntent.status === 'succeeded') {
        navigate('/success', {
          state: {
            paymentId: paymentIntent.id,
            amount: amount,
            currency: 'USD',
          },
        });
      }
    } catch (err) {
      setError(err.message || 'Payment failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      style={{
        maxWidth: '500px',
        margin: '2rem auto',
        padding: '2.5rem',
        border: '1px solid #e5e7eb',
        borderRadius: '12px',
        boxShadow:
          '0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05)',
        background: '#fff',
        fontFamily: 'Inter, -apple-system, BlinkMacSystemFont, sans-serif',
      }}
    >
      <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
        <h2
          style={{
            color: '#111827',
            marginBottom: '0.5rem',
            fontSize: '1.5rem',
            fontWeight: '600',
          }}
        >
          Legal Consultation Payment
        </h2>
        <p style={{ color: '#6b7280', fontSize: '0.875rem' }}>
          Secure payment processed via{' '}
          {paymentMethod === 'razorpay' ? 'Razorpay' : 'Stripe'}
        </p>
      </div>

      <div style={{ marginBottom: '1.5rem' }}>
        <label
          style={{
            display: 'block',
            marginBottom: '0.5rem',
            fontWeight: '500',
            color: '#374151',
            fontSize: '0.875rem',
          }}
        >
          Payment Method
        </label>
        <div
          style={{
            display: 'flex',
            border: '1px solid #e5e7eb',
            borderRadius: '8px',
            overflow: 'hidden',
          }}
        >
          <button
            onClick={() => setPaymentMethod('razorpay')}
            style={{
              flex: 1,
              padding: '0.75rem',
              background: paymentMethod === 'razorpay' ? '#4f46e5' : '#f9fafb',
              color: paymentMethod === 'razorpay' ? 'white' : '#374151',
              border: 'none',
              cursor: 'pointer',
              fontWeight: '500',
              transition: 'all 0.2s',
            }}
          >
            Razorpay
          </button>
          <button
            onClick={() => setPaymentMethod('stripe')}
            style={{
              flex: 1,
              padding: '0.75rem',
              background: paymentMethod === 'stripe' ? '#4f46e5' : '#f9fafb',
              color: paymentMethod === 'stripe' ? 'white' : '#374151',
              border: 'none',
              cursor: 'pointer',
              fontWeight: '500',
              transition: 'all 0.2s',
            }}
          >
            Stripe
          </button>
        </div>
      </div>

      <div style={{ marginBottom: '1.5rem' }}>
        <label
          style={{
            display: 'block',
            marginBottom: '0.5rem',
            fontWeight: '500',
            color: '#374151',
            fontSize: '0.875rem',
          }}
        >
          Amount ({paymentMethod === 'razorpay' ? '₹' : '$'})
        </label>
        <div
          style={{
            position: 'relative',
            display: 'flex',
            alignItems: 'center',
          }}
        >
          <span
            style={{
              position: 'absolute',
              left: '12px',
              color: '#9ca3af',
              fontWeight: '500',
            }}
          >
            {paymentMethod === 'razorpay' ? '₹' : '$'}
          </span>
          <input
            type="number"
            value={amount}
            onChange={(e) => setAmount(Math.max(0, e.target.value))}
            min="0"
            step="1"
            style={{
              width: '100%',
              padding: '0.75rem 0.75rem 0.75rem 32px',
              border: '1px solid #e5e7eb',
              borderRadius: '8px',
              fontSize: '1rem',
              color: '#111827',
              transition: 'border 0.2s',
            }}
            onFocus={(e) => (e.target.style.borderColor = '#4f46e5')}
            onBlur={(e) => (e.target.style.borderColor = '#e5e7eb')}
          />
        </div>
      </div>

      {paymentMethod === 'stripe' && (
        <div style={{ marginBottom: '1.5rem' }}>
          <label
            style={{
              display: 'block',
              marginBottom: '0.5rem',
              fontWeight: '500',
              color: '#374151',
              fontSize: '0.875rem',
            }}
          >
            Card Details
          </label>
          <div
            id="card-element"
            style={{
              padding: '1rem',
              border: '1px solid #e5e7eb',
              borderRadius: '8px',
              background: '#f9fafb',
              transition: 'border 0.2s',
            }}
          ></div>
          <div
            style={{
              display: 'flex',
              marginTop: '0.5rem',
              gap: '0.5rem',
            }}
          >
            <div
              style={{
                padding: '0.25rem 0.5rem',
                background: '#f3f4f6',
                borderRadius: '4px',
              }}
            >
              <img
                src="https://js.stripe.com/v3/fingerprinted/img/visa-3656bc05d6406c048f101a36f64bdf0d.svg"
                alt="Visa"
                style={{ height: '20px' }}
              />
            </div>
            <div
              style={{
                padding: '0.25rem 0.5rem',
                background: '#f3f4f6',
                borderRadius: '4px',
              }}
            >
              <img
                src="https://js.stripe.com/v3/fingerprinted/img/mastercard-4d8844094130711885b5e41b28c9848f.svg"
                alt="Mastercard"
                style={{ height: '20px' }}
              />
            </div>
            <div
              style={{
                padding: '0.25rem 0.5rem',
                background: '#f3f4f6',
                borderRadius: '4px',
              }}
            >
              <img
                src="https://js.stripe.com/v3/fingerprinted/img/amex-a49b82f46c5cd6a96a6e418a6ca1717c.svg"
                alt="American Express"
                style={{ height: '20px' }}
              />
            </div>
          </div>
        </div>
      )}

      {error && (
        <div
          style={{
            padding: '0.75rem',
            margin: '1rem 0',
            background: '#fee2e2',
            color: '#b91c1c',
            borderRadius: '8px',
            fontSize: '0.875rem',
            display: 'flex',
            alignItems: 'center',
            gap: '0.5rem',
          }}
        >
          <svg
            style={{ width: '20px', height: '20px', flexShrink: 0 }}
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
            />
          </svg>
          {error}
        </div>
      )}

      <button
        onClick={
          paymentMethod === 'razorpay'
            ? handleRazorpayPayment
            : handleStripePayment
        }
        disabled={loading}
        style={{
          width: '100%',
          padding: '0.875rem',
          background: '#4f46e5',
          color: 'white',
          border: 'none',
          borderRadius: '8px',
          fontSize: '1rem',
          fontWeight: '500',
          cursor: 'pointer',
          transition: 'all 0.2s',
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          gap: '0.5rem',
          boxShadow: '0 1px 2px 0 rgba(0, 0, 0, 0.05)',
        }}
        onMouseOver={(e) => (e.target.style.background = '#4338ca')}
        onMouseOut={(e) => (e.target.style.background = '#4f46e5')}
      >
        {loading ? (
          <>
            <svg
              style={{
                width: '20px',
                height: '20px',
                animation: 'spin 1s linear infinite',
              }}
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"
              />
            </svg>
            Processing Payment...
          </>
        ) : (
          `Pay ${paymentMethod === 'razorpay' ? '₹' : '$'}${amount}`
        )}
      </button>

      <div
        style={{
          marginTop: '1.5rem',
          padding: '1rem',
          background: '#f9fafb',
          borderRadius: '8px',
          fontSize: '0.75rem',
          color: '#6b7280',
          textAlign: 'center',
        }}
      >
        <div
          style={{
            display: 'flex',
            justifyContent: 'center',
            gap: '0.5rem',
            marginBottom: '0.5rem',
          }}
        >
          <svg
            style={{ width: '16px', height: '16px' }}
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"
            />
          </svg>
          <span>Secure Payment</span>
        </div>
        <p>
          Your payment information is processed securely. We do not store any
          payment details.
        </p>
      </div>

      <style>{`
        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
        input[type="number"]::-webkit-inner-spin-button,
        input[type="number"]::-webkit-outer-spin-button {
          -webkit-appearance: none;
          margin: 0;
        }
      `}</style>
    </div>
  );
};

export default Payment;
