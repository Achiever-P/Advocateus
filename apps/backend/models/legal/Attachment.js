// models/Attachment.js
import mongoose from 'mongoose';

const attachmentSchema = new mongoose.Schema({
  source: { type: String, enum: ['whatsapp', 'gmail'], required: true },
  filename: { type: String, required: true },
  contentType: { type: String, required: true },
  tempPath: { type: String, required: true }, // local /tmp or S3 temp bucket
  s3Key: { type: String }, // final S3 key after saving
  status: { type: String, enum: ['pending', 'saved'], default: 'pending' },
  receivedAt: { type: Date, default: Date.now },
  savedAt: { type: Date },
});

export default mongoose.model('Attachment', attachmentSchema);
