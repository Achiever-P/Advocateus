import mongoose from 'mongoose';
import User from '../user.js';

const firmSchema = new mongoose.Schema({
  firstName: { type: String, required: true, trim: true }, // Contact person
  lastName: { type: String, required: true, trim: true },
  contact_phone: {
    type: String,
    required: function () {
      return this.profileComplete !== false;
    },
  },
  firmName: {
    type: String,
    required: function () {
      return this.profileComplete !== false;
    },
  },
  firmAddress: {
    type: String,
    required: function () {
      return this.profileComplete !== false;
    },
  },
  regNumber: {
    type: String,
    required: function () {
      return this.profileComplete !== false;
    },
  },
  cityState: {
    type: String,
    required: function () {
      return this.profileComplete !== false;
    },
  },
  website: String,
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
  profileComplete: { type: Boolean, default: true }, // For Google OAuth users who need to complete profile
  profileImage: String,
});

const Firm = User.discriminator('firm', firmSchema);
export default Firm;
