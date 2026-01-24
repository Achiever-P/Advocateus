import mongoose from 'mongoose';
const { Schema } = mongoose;

const ChatMessageSchema = new Schema({
  thread_id: { type: Schema.Types.ObjectId, ref: 'ChatThread', required: true },
  sender_id: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  message_text: String,
  message_type: {
    type: String,
    enum: ['text', 'file', 'voice'],
    default: 'text',
  },
  file_url: String,
  seen_by: [{ type: Schema.Types.ObjectId, ref: 'User' }],
  mentions: [{ type: Schema.Types.ObjectId, ref: 'User' }],
  sent_at: { type: Date, default: Date.now },
});

const ChatMessage =
  mongoose.models.ChatMessage ||
  mongoose.model('ChatMessage', ChatMessageSchema);

export default ChatMessage;
