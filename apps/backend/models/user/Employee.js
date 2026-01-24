import mongoose from 'mongoose';
import User from '../user.js';

const employeeSchema = new mongoose.Schema({
  firstName: { type: String, required: true, trim: true },
  lastName: { type: String, required: true, trim: true },
  contact_phone: { type: String, required: true },
  barNumber: { type: String, required: true },
  yearsOfExperience: { type: Number, min: 0, required: true },
  specialties: [{ type: String, required: true }],
  firmId: { type: mongoose.Schema.Types.ObjectId, ref: 'Firm' },
});

const Employee = User.discriminator('employee', employeeSchema);
export default Employee;
