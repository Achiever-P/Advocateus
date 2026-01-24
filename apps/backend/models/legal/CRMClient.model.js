import mongoose from 'mongoose';

const crmClientSchema = new mongoose.Schema({
  clientId: { type: String, unique: true },
  name: String,
  status: String,
  lastInteraction: Date,
});

export default mongoose.model('CRMClient', crmClientSchema);
