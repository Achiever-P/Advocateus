import mongoose from 'mongoose';

const { Schema, model } = mongoose;

const paymentSchemas = new Schema({
  lawyerId: { type: Schema.Types.ObjectId, ref: 'Lawyer', required: true },
  paymentMonth: { type: String, required: true },
  amount: { type: Number, required: true },
  status: {
    type: String,
    enum: ['PENDING', 'SUCCESS', 'FAILED'],
    default: 'PENDING',
  },
  invoiceUrl: { type: String },
  createdAt: { type: Date, default: Date.now },
});

const Payments = mongoose.models.Payment || model('Payment', paymentSchemas);

export default Payments;
