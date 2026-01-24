// src/models/Appointment.js

import mongoose from 'mongoose';

const appointmentSchema = new mongoose.Schema(
  {
    client_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    lawyer_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    start_datetime: {
      type: Date,
      required: true,
    },
    end_datetime: {
      type: Date,
      required: true,
    },
    status: {
      type: String,
      enum: ['pending', 'confirmed', 'cancelled', 'completed'],
      default: 'pending',
    },
    meeting_link: {
      type: String,
      default: '',
    },
    mode: {
      type: String,
      enum: ['in-person', 'video', 'call'],
      required: true,
    },
    notes: {
      type: String,
      default: '',
    },
    calendar_event_id: {
      type: String,
      default: '',
    },
  },
  { timestamps: true }
);

export default mongoose.model('Appointment', appointmentSchema);
