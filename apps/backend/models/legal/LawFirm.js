import mongoose from 'mongoose';

const LawFirmSchema = new mongoose.Schema({
  name: { type: String, required: true },
  subscriptionStatus: {
    type: String,
    enum: ['active', 'inactive'],
    default: 'active',
  },
  members: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
  createdAt: { type: Date, default: Date.now },
});

export default mongoose.model('LawFirm', LawFirmSchema);
