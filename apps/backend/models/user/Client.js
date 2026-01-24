import mongoose from 'mongoose';
import User from '../user.js';

const clientSchema = new mongoose.Schema({
  firstName: { type: String, required: true, trim: true },
  lastName: { type: String, required: true, trim: true },
  phone: {
    type: String,
    required: function () {
      // Phone is required only if user has a password (not OAuth)
      return !this.googleId && !this.facebookId;
    },
  },
  address: { type: String, trim: true },
  profileImage: String,
});

const Client = User.discriminator('client', clientSchema);
export default Client;
