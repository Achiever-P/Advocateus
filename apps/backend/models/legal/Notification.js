import mongoose from 'mongoose';

const { Schema, model } = mongoose;

const notificationSchema = new Schema({
  lawyerId: { type: Schema.Types.ObjectId, ref: 'lawyer', required: true },
  firmId: { type: Schema.Types.ObjectId, ref: 'Firm' },
  title: { type: String, required: true },
  message: { type: String, required: true },
  isUrgent: { type: Boolean, default: false },
  sentAt: { type: Date, default: Date.now },
  type: {
    type: String,
    enum: [
      'general',
      'invite',
      'employee-accepted',
      'employee-rejected',
      'reminder',
    ],
    default: 'general',
  },
  status: {
    type: String,
    enum: ['pending', 'accepted', 'rejected', 'info'],
    default: 'pending',
  },
});

const Notification =
  mongoose.models.Notification || model('Notification', notificationSchema);
export default Notification;
