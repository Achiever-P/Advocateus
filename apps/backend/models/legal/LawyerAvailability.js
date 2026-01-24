// src/models/LawyerAvailability.js
import mongoose from 'mongoose';

const lawyerAvailabilitySchema = new mongoose.Schema(
  {
    lawyer_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    day_of_week: {
      // 0=Sunday … 6=Saturday
      type: Number,
      required: true,
      min: 0,
      max: 6,
    },
    available_slots: {
      // e.g. ["09:00|in-person", "09:30|video", …]
      type: [String],
      default: [],
    },
    timezone: {
      type: String,
      default: 'UTC',
    },
  },
  { timestamps: true }
);

export default mongoose.model('LawyerAvailability', lawyerAvailabilitySchema);
