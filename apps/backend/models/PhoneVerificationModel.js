import mongoose from 'mongoose';

const verificationCodeSchema = new mongoose.Schema({
  phoneNumber: {
    type: String,
    required: true,
    unique: true,
  },
  code: {
    type: String,
    required: true,
  },
  createdAt: {
    type: Date,
    default: Date.now,
    expires: '10m', // Code expires in 10 minutes
  },
});

export default mongoose.model('VerificationCode', verificationCodeSchema);
