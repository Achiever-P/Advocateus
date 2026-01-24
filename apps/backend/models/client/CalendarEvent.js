import mongoose from 'mongoose';

const CalendarEventSchema = new mongoose.Schema(
  {
    event_id: { type: String, required: true, unique: true },
    title: { type: String, required: true },
    date: { type: Date, required: true },
    user_id: { type: String, required: true },
    // Multi-tenant scoping: Firm that owns this event/task
    firmId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Firm',
      default: null,
    },
    type: { type: String, default: 'personal' },
    location: { type: String, default: '' },
    description: { type: String, default: '' },
    startTime: { type: Date },
    endTime: { type: Date },
    google_event_id: { type: String },
    // Reminder flags
    reminder10Sent: { type: Boolean, default: false },
  },
  { timestamps: true }
);

CalendarEventSchema.index({ firmId: 1, date: 1 });
CalendarEventSchema.index({ user_id: 1, date: 1 });
CalendarEventSchema.index({ startTime: 1, reminder10Sent: 1 });

const CalendarEvent = mongoose.model('CalendarEvent', CalendarEventSchema);
export default CalendarEvent;
