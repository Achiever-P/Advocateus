const mongoose = require('mongoose');

const ChatLogSchema = new mongoose.Schema({
  clientId: { type: mongoose.Schema.Types.ObjectId, required: true },
  query: { type: String, required: true },
  botReply: { type: String, required: true },
  timestamp: { type: Date, default: Date.now },
  escalated: { type: Boolean, default: false },
});

module.exports = mongoose.model('ChatLog', ChatLogSchema);
