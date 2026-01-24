// models/Lawyer.js
import mongoose from 'mongoose';

const lawyerSchema = new mongoose.Schema({
  firmId: { type: mongoose.Schema.Types.ObjectId, ref: 'Firm', required: true },
  name: String,

  email: { type: String, unique: true },
  phone: String,
  specialization: String,
  experienceYears: Number,
  profilePicture: String,
  createdAt: { type: Date, default: Date.now },
});
const Lawyers =
  mongoose.models.Lawyers || mongoose.model('Lawyers', lawyerSchema);

export default Lawyers;
