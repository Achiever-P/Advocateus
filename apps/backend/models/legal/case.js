// models/Case.js
import mongoose from 'mongoose';

// Sub-schema for history entries
const historySchema = new mongoose.Schema(
  {
    date: { type: Date, required: true },
    event: { type: String, required: true },
    details: { type: String },
  },
  { _id: false }
);

const caseSchema = new mongoose.Schema(
  {
    caseNumber: { type: String, unique: true, required: true },
    title: { type: String, required: true },
    status: {
      type: String,
      enum: ['open', 'pending', 'closed'],
      default: 'open',
    },
    caseType: { type: String }, // e.g. "Civil Litigation"
    priority: { type: String }, // e.g. "high", "medium", "low"
    filingDate: { type: Date },
    nextHearingDate: { type: Date },
    courtName: { type: String },
    judge: { type: String },
    description: { type: String },
    petitioner: { type: String },
    respondent: { type: String },
    assignedAttorney: { type: String },
    history: { type: [historySchema], default: [] },
    lastFetchedAt: { type: Date }, // tracks when you last pulled from E-Courts
    created_by: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }, // associate with creator
  },
  {
    timestamps: true,
  }
);

export default mongoose.model('Case', caseSchema);
