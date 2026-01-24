import mongoose from 'mongoose';
import User from '../user.js';

const lawyerSchema = new mongoose.Schema({
  firstName: { type: String, required: true, trim: true },
  lastName: { type: String, required: true, trim: true },
  contact_phone: {
    type: String,
    required: function () {
      return this.profileComplete !== false;
    },
  },
  barNumber: {
    type: String,
    required: function () {
      return this.profileComplete !== false;
    },
  },
  yearsOfExperience: {
    type: Number,
    min: 0,
    required: function () {
      return this.profileComplete !== false;
    },
  },
  specialties: [
    {
      type: String,
      required: function () {
        return this.profileComplete !== false;
      },
    },
  ],
  address: { type: String, trim: true },
 
  // Professional Details fields
  consultationFee: { type: String, trim: true },
  location: { type: String, trim: true },
  availability: { type: String, default: 'Available', enum: ['Available', 'Not Available'] },
  specialization: { type: String, trim: true },
  language: { type: String, trim: true },
  bio: { type: String, trim: true },
  testimonials: { type: String, trim: true },
  // Weekly Availability map: Sunday..Saturday -> { available, startTime, endTime }
  weeklyAvailability: {
    type: Map,
    of: new mongoose.Schema({
      available: { type: Boolean, default: false },
      startTime: { type: String, default: null },
      endTime: { type: String, default: null }
    }, { _id: false }),
    default: {
      Sunday:   { available: false, startTime: null, endTime: null },
      Monday:   { available: true,  startTime: null, endTime: null },
      Tuesday:  { available: true,  startTime: null, endTime: null },
      Wednesday:{ available: true,  startTime: null, endTime: null },
      Thursday: { available: true,  startTime: null, endTime: null },
      Friday:   { available: true,  startTime: null, endTime: null },
      Saturday: { available: false, startTime: null, endTime: null }
    }
  },
  profileComplete: { type: Boolean, default: true },
  profileImage: String

});

const Lawyer = User.discriminator('lawyer', lawyerSchema);
export default Lawyer;
