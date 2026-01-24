import mongoose from 'mongoose';

const serviceSchema = new mongoose.Schema({
  description: { type: String, required: true },
  quantity: { type: Number, required: true },
  price: { type: Number, required: true },
});

const invoiceSchema = new mongoose.Schema(
  {
    invoiceNumber: { type: String, required: true },
    clientName: { type: String, required: true },
    clientEmail: { type: String, required: true },

    // ✅ Add these two missing fields:
    lawyerName: { type: String, required: true },
    lawyerEmail: { type: String, required: true },

    totalAmount: { type: Number, required: true },
    dateIssued: { type: Date, required: true },
    status: {
      type: String,
      enum: ['Paid', 'Pending', 'Overdue'],
      default: 'Pending',
    },
    services: [serviceSchema],
  },
  { timestamps: true }
);

const Invoice = mongoose.model('Invoice', invoiceSchema);

export default Invoice;
