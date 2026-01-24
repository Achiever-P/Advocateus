import mongoose from 'mongoose';

const paymentSchema = new mongoose.Schema(
  {
    clientId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    lawyerId: { type: mongoose.Schema.Types.ObjectId, ref: 'Lawyer' },
    appointmentId: { type: mongoose.Schema.Types.ObjectId, ref: 'Appointment' },
    razorpayOrderId: String,
    razorpayPaymentId: String,
    razorpaySignature: String,
    amount: Number,
    status: {
      type: String,
      enum: ['PENDING', 'SUCCESS', 'FAILED'],
      default: 'PENDING',
    },
    paymentMode: String,
  },
  { timestamps: true }
);

// Only define the model if it hasn’t been registered already:
const Payment =
  mongoose.models.Payment || mongoose.model('Payment', paymentSchema);

export default Payment;
