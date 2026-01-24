import mongoose from 'mongoose';
const { Schema, model, Types } = mongoose;

const RuleSchema = new Schema({
  ownerId: { type: Types.ObjectId, ref: 'User', required: true },
  sourceType: { type: String, enum: ['email', 'whatsapp'], required: true },
  condition: { type: String, required: true }, // substring to match against sender or sender ID
  folder: { type: String, required: true },
  createdAt: { type: Date, default: Date.now },
});

const Rule = model('Rule', RuleSchema);
export default Rule;
