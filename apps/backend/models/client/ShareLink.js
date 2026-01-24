// models/ShareLink.js
import bcrypt from 'bcrypt';
import mongoose from 'mongoose';

const { Schema, model, Types } = mongoose;

const ShareLinkSchema = new Schema({
  docId: { type: Types.ObjectId, ref: 'Document', required: true },
  token: { type: String, required: true, unique: true },
  passwordHash: { type: String }, // only if password-protected
  expiresAt: { type: Date, required: true },
  createdAt: { type: Date, default: Date.now },
});

// instance method to check password
ShareLinkSchema.methods.checkPassword = function (plaintext) {
  if (!this.passwordHash) return Promise.resolve(true);
  return bcrypt.compare(plaintext, this.passwordHash);
};

export default model('ShareLink', ShareLinkSchema);
