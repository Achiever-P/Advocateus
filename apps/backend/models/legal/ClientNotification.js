import mongoose from 'mongoose';

const clientNotificationSchema = new mongoose.Schema(
  {
    client: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    title: {
      type: String,
      required: true,
    },
    message: {
      type: String,
      required: true,
    },
    type: {
      type: String,
      enum: [
        'appointment_request',
        'case_update',
        'payment',
        'document',
        'general',
      ],
      default: 'appointment_request',
    },
    appointmentRequest: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'AppointmentRequest',
    },
    read: {
      type: Boolean,
      default: false,
    },
    createdAt: {
      type: Date,
      default: Date.now,
    },
  },
  {
    timestamps: true,
  }
);

// Index for efficient queries
clientNotificationSchema.index({ client: 1, read: 1, createdAt: -1 });

const ClientNotification = mongoose.model(
  'ClientNotification',
  clientNotificationSchema
);

export default ClientNotification;
