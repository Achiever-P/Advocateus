import mongoose from 'mongoose';
const { Schema, model, Types } = mongoose;

// Folder schema
const FolderSchema = new Schema({
  ownerId: { type: Types.ObjectId, ref: 'User', required: true },
  name: { type: String, required: true },
  parentId: { type: Types.ObjectId, ref: 'Folder', default: null },
  createdAt: { type: Date, default: Date.now },
});

// Version sub-schema for Document
const VersionSchema = new Schema(
  {
    timestamp: { type: Date, default: Date.now },
    editorId: { type: Types.ObjectId, ref: 'User' },
    changeSummary: { type: String },
    fileUrl: { type: String },
  },
  { _id: false }
);

// SharedWith sub-schema
const SharedSchema = new Schema(
  {
    userId: { type: Types.ObjectId, ref: 'User' },
    permission: {
      type: String,
      enum: ['view', 'comment', 'edit'],
      default: 'view',
    },
  },
  { _id: false }
);

// Document schema
const DocumentSchema = new Schema({
  ownerId: { type: Types.ObjectId, ref: 'User', required: true },
  name: { type: String, required: true },
  url: { type: String, required: true },
  folder: { type: String, default: 'Personal Docs' },
  tags: [{ type: String }],
  type: { type: String, required: true },
  versions: [VersionSchema],
  sharedWith: [SharedSchema],
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now },
});

// WebhookLog schema
const WebhookLogSchema = new Schema({
  type: { type: String, enum: ['email', 'whatsapp'], required: true },
  sender: { type: String, required: true },
  fileName: { type: String, required: true },
  folder: { type: String, required: true },
  status: { type: String, enum: ['success', 'fail'], default: 'success' },
  receivedAt: { type: Date, default: Date.now },
  error: { type: String },
});

// AuditLog schema
const AuditLogSchema = new Schema({
  docId: { type: Types.ObjectId, ref: 'Document', required: true },
  userId: { type: Types.ObjectId, ref: 'User', required: true },
  action: { type: String, required: true },
  ip: { type: String },
  timestamp: { type: Date, default: Date.now },
});

// Model exports
const Folder = model('Folder', FolderSchema);
const Document =
  mongoose.models.Document || mongoose.model('Document', DocumentSchema);
const WebhookLog = model('WebhookLog', WebhookLogSchema);
const AuditLog = model('AuditLog', AuditLogSchema);

export { AuditLog, Document, Folder, WebhookLog };
