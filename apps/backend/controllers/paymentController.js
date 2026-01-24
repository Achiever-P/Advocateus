import crypto from 'crypto';
import Razorpay from 'razorpay';
import Appointment from '../models/Appointment.js';
import Payment from '../models/paymentModels.js';

// ✅ Create Razorpay Order
const createOrder = async (req, res) => {
  try {
    const { lawyerId, amount, caseId, clientId, paymentMonth } = req.body; // <-- add paymentMonth
    const appointmentId = caseId; // correctly map caseId to appointmentId

    const razorpay = new Razorpay({
      key_id: process.env.RAZORPAY_KEY_ID,
      key_secret: process.env.RAZORPAY_KEY_SECRET,
    });

    const options = {
      amount: amount * 100,
      currency: 'INR',
      receipt: `receipt_${appointmentId}_${Date.now()}`,
    };

    const order = await razorpay.orders.create(options);

    await Payment.create({
      clientId,
      lawyerId,
      appointmentId,
      paymentMonth, // <-- add this line!
      razorpayOrderId: order.id,
      amount,
      status: 'PENDING',
    });

    res.json({
      orderId: order.id,
      amount: amount,
      razorpayKey: process.env.RAZORPAY_KEY_ID,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ msg: 'Error creating order' });
  }
};

// ✅ Verify Razorpay Payment (this is where your bug was)
const verifyPayment = async (req, res) => {
  try {
    const { razorpayOrderId, razorpayPaymentId, razorpaySignature } = req.body;

    const sign = `${razorpayOrderId}|${razorpayPaymentId}`;

    console.log('Incoming data:', {
      razorpayOrderId,
      razorpayPaymentId,
      razorpaySignature,
    });

    const expectedSignature = crypto
      .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET)
      .update(sign)
      .digest('hex');

    console.log('Generated signature:', expectedSignature);

    if (expectedSignature === razorpaySignature) {
      const payment = await Payment.findOneAndUpdate(
        { razorpayOrderId },
        {
          razorpayPaymentId,
          razorpaySignature,
          status: 'SUCCESS',
          updatedAt: Date.now(),
        },
        { new: true }
      );

      if (!payment) {
        console.error('Payment not found for verification');
        return res.status(404).json({ msg: 'Payment not found' });
      }

      if (payment.appointmentId) {
        await Appointment.findByIdAndUpdate(payment.appointmentId, {
          paid: true,
          paymentDetails: {
            amount: payment.amount,
            transactionId: razorpayPaymentId,
            paymentDate: new Date(),
          },
        });
      } else {
        console.warn('appointmentId missing in payment record.');
      }

      res.json({ msg: 'Payment verified & appointment updated!' });
    } else {
      await Payment.findOneAndUpdate(
        { razorpayOrderId },
        { status: 'FAILED', updatedAt: Date.now() }
      );
      res.status(400).json({ msg: 'Signature mismatch - Payment failed' });
    }
  } catch (err) {
    console.error('VerifyPayment ERROR:', err);
    res.status(500).json({ msg: 'Error verifying payment' });
  }
};

// ✅ Razorpay Webhook (optional)
const handleWebhook = async (req, res) => {
  try {
    const webhookSecret = process.env.RAZORPAY_WEBHOOK_SECRET;
    const receivedSignature = req.headers['x-razorpay-signature'];
    const generatedSignature = crypto
      .createHmac('sha256', webhookSecret)
      .update(JSON.stringify(req.body))
      .digest('hex');

    if (receivedSignature === generatedSignature) {
      const event = req.body.event;

      if (event === 'payment.captured') {
        const paymentId = req.body.payload.payment.entity.id;
        const orderId = req.body.payload.payment.entity.order_id;

        await Payment.findOneAndUpdate(
          { razorpayOrderId: orderId },
          {
            status: 'SUCCESS',
            razorpayPaymentId: paymentId,
            updatedAt: Date.now(),
          }
        );
      }

      res.json({ status: 'Webhook verified & processed' });
    } else {
      res.status(400).json({ msg: 'Invalid webhook signature' });
    }
  } catch (err) {
    console.error(err);
    res.status(500).json({ msg: 'Webhook error' });
  }
};

const listPayments = async (req, res) => {
  // Implement your logic here, e.g.:
  // const payments = await Payment.find({});
  // res.json(payments);
  res.status(501).json({ msg: 'Not implemented' });
};

export default {
  createOrder,
  verifyPayment,
  handleWebhook,
  listPayments,
};
