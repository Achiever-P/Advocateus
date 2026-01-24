import mongoose from 'mongoose';

const CommentSchema = new mongoose.Schema(
  {
    text: { type: String, required: true },
    addedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    addedAt: { type: Date, default: Date.now },
  },
  { _id: true }
);

const causelistSchema = new mongoose.Schema(
  {
    date: { type: Date, required: true },
    hearing_at: { type: Date }, // combines date+time if you prefer
    hearing_time_label: { type: String }, // optional human-readable
    court_name: { type: String, required: true },
    bench: { type: String },
    court_hall: { type: String },
    case_number: { type: String, required: true, index: true },
    case_title: { type: String, required: true },
    reminders: {
      oneDay: { type: Boolean, default: false },
      oneHour: { type: Boolean, default: false },
    },
    petitioner: { type: String, required: true },
    respondent: { type: String, required: true },
    advocate_name: { type: String, required: true },
    assigned_to: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    lawfirm_id: { type: mongoose.Schema.Types.ObjectId, ref: 'LawFirm' },
    status: {
      type: String,
      enum: ['scheduled', 'heard', 'adjourned', 'completed'],
      default: 'scheduled',
      index: true,
    },
    comments: [CommentSchema],
    calendar_event_id: { type: String },
  },
  {
    timestamps: true,
  }
);

// compound index to look up by lawyer & day
causelistSchema.index({ assigned_to: 1, date: 1 });

causelistSchema.virtual('caseDisplay').get(function () {
  return `${this.case_number} — ${this.case_title}`;
});

export default mongoose.model('Causelist', causelistSchema);
