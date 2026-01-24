import mongoose from 'mongoose';

const ChatMessageSchema = new mongoose.Schema({
  from: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  to: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  message: { type: String, required: true },
  timestamp: { type: Date, default: Date.now },
});

const ChatMessage =
  mongoose.models.ChatMessage ||
  mongoose.model('ChatMessage', ChatMessageSchema);

export default ChatMessage;
