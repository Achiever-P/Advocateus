import mongoose from 'mongoose';

const SharedFileSchema = new mongoose.Schema({
  clientId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  fileUrl: { type: String, required: true },
  fileName: { type: String, required: true },
  uploadedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  uploadedAt: { type: Date, default: Date.now },
  // Add any other fields you need (e.g., threadId, fileType, etc.)
});

const SharedFile = mongoose.model('SharedFile', SharedFileSchema);

export default SharedFile;
