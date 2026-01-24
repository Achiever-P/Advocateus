import mongoose from 'mongoose';

const AppointmentRequestSchema = new mongoose.Schema(
  {
    client: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    lawyer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    time: { type: Date, required: true },
    type: { type: String, default: 'Consultation' },
    status: {
      type: String,
      enum: ['Pending', 'Accepted', 'Rejected'],
      default: 'Pending',
    },
    // Add any additional fields you need here
  },
  { timestamps: true }
);

const AppointmentRequest = mongoose.model(
  'AppointmentRequest',
  AppointmentRequestSchema
);

export default AppointmentRequest;
