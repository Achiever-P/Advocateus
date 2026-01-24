import mongoose from 'mongoose';

const { Schema } = mongoose;

const ChatThreadSchema = new Schema({
  type: { type: String, enum: ['case', 'group', 'private'], required: true },
  case_id: { type: Schema.Types.ObjectId, ref: 'Case' },
  firm_id: { type: Schema.Types.ObjectId, ref: 'Firm', required: false },
  participants: [{ type: Schema.Types.ObjectId, ref: 'User' }],
  created_by: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  created_at: { type: Date, default: Date.now },
});

const ChatThread = mongoose.model('ChatThread', ChatThreadSchema);
export default ChatThread;
