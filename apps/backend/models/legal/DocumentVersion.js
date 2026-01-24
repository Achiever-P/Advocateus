// models/DocumentVersion.js
import mongoose from 'mongoose';

const DocumentVersionSchema = new mongoose.Schema({
  documentId: {
    type: mongoose.Types.ObjectId,
    ref: 'Document',
    required: true,
  },
  s3Key: { type: String, required: true },
  savedBy: { type: mongoose.Types.ObjectId, ref: 'User' },
  savedAt: { type: Date, default: Date.now },
  changeSummary: { type: String },
});

DocumentVersionSchema.index({ documentId: 1, versionNumber: -1 });

export default mongoose.model('DocumentVersion', DocumentVersionSchema);
