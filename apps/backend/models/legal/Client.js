import mongoose from 'mongoose';

const CaseSummarySchema = new mongoose.Schema({
  title: String,
  status: String,
  court: String,
  filing_date: Date,
});

const CommunicationLogSchema = new mongoose.Schema({
  type: { type: String, enum: ['chat', 'call', 'email'] },
  timestamp: Date,
  content: String,
});

const ClientSchema = new mongoose.Schema({
  name: { type: String, required: true },
  phone: String,
  email: { type: String, required: true },
  company: String, // ✅ Added
  status: {
    type: String,
    enum: ['active', 'inactive', 'pending'],
    default: 'active',
  }, // ✅ Added
  type: {
    type: String,
    enum: ['individual', 'business', 'non-profit', 'government'],
    default: 'individual',
  }, // ✅ Added
  address: String,
  pan_or_aadhar: String,
  associated_lawyers: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
  case_summary: [CaseSummarySchema],
  documents: [String],
  tags: [String],
  communication_log: [CommunicationLogSchema],
  notes: String,
  created_by: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  created_at: { type: Date, default: Date.now },
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }, // <-- link to User
});

export default mongoose.model('Client', ClientSchema);
