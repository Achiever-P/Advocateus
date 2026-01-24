import mongoose from 'mongoose';

const DocumentSchema = new mongoose.Schema(
  {
    title: { type: String }, // will add required too later
    fileUrl: { type: String }, // Public URL to access file if needed
    s3Key: { type: String, required: true }, // Path/key in S3
    uploadedBy: { type: String }, // will add required too later
    sharedWith: { type: [String], default: [] },
    status: {
      type: String,
      enum: ['draft', 'signed', 'final'],
      default: 'draft',
    },
    annotations: [
      {
        userId: String,
        comment: String,
        page: Number,
        coords: {
          x: Number,
          y: Number,
        },
      },
    ],
    signedBy: { type: [String], default: [] },
    versions: [
      {
        versionUrl: String,
        updatedBy: String,
        timestamp: { type: Date, default: Date.now },
      },
    ],
  },
  {
    timestamps: true,
  }
);

const Document = mongoose.model('Document', DocumentSchema);
export default Document;
