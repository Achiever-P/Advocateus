import mongoose from 'mongoose';

const chatThreadSchema = new mongoose.Schema({
  type: {
    type: String,
    enum: ['case', 'group', 'private'],
    required: true,
  },
  case_id: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Case',
    default: null,
  },
  firm_id: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Firm',
    required: true,
  },
  participants: [
    {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
  ],
  created_by: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  created_at: {
    type: Date,
    default: Date.now,
  },
});

export default mongoose.model('ChatThread', chatThreadSchema);
