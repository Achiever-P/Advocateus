import mongoose from 'mongoose';
const eventSchema = new mongoose.Schema(
  {
    event_id: {
      type: String,
      required: true,
      unique: true,
    },
    title: {
      type: String,
      required: true,
    },
    date: {
      type: Date,
      required: true,
    },
    user_id: {
      type: String,
      required: true,
    },
    case_id: { type: String },
    type: {
      type: String,
      enum: ['court', 'meeting', 'appointment', 'personal'],
      default: 'court',
    },
    participants: [String],
    repeat: {
      type: String,
      enum: ['none', 'daily', 'weekly', 'monthly'],
      default: 'none',
    },
    reminder_time: { type: String, default: '1 hour before' },
    language: { type: String, default: 'en' },
    notes: { type: String },
    synced_with_google: { type: Boolean, default: false },
  },
  { timestamps: true }
);

export default mongoose.model('event', eventSchema);
