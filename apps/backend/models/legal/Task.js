import mongoose from 'mongoose';

const taskSchema = new mongoose.Schema({
  firmId: { type: mongoose.Schema.Types.ObjectId, ref: 'Firm' },
  lawyerId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Lawyer',
    required: true,
  },
  title: String,
  description: String,
  status: {
    type: String,
    enum: ['pending', 'in_progress', 'completed'],
    default: 'pending',
  },
  priority: {
    type: String,
    enum: ['low', 'medium', 'high'],
    default: 'medium',
  },
  dueDate: Date,
  createdAt: { type: Date, default: Date.now },
});

const LawyerTask =
  mongoose.models.LawyerTask || mongoose.model('LawyerTask', taskSchema);
export default LawyerTask;
