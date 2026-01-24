import dotenv from 'dotenv';
import mongoose from 'mongoose';
import connectDB from '../config/database.js';
import Appointment from '../models/Appointment.js';

dotenv.config();

const dummyClientId = new mongoose.Types.ObjectId();
const dummyLawyerId = new mongoose.Types.ObjectId();

const insertDummyAppointment = async () => {
  try {
    await connectDB(); // ✅ using your main DB connection logic

    const appointment = new Appointment({
      client_id: dummyClientId,
      lawyer_id: dummyLawyerId,
      mode: 'video',
      start_datetime: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000),
      end_datetime: new Date(
        Date.now() + 2 * 24 * 60 * 60 * 1000 + 60 * 60 * 1000
      ),
      caseType: 'Civil Dispute',
      description:
        'This is test appointment inserted for Razorpay Payment Integration.',
      preferredDate: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000),
      preferredTime: '10:00 AM',
      duration: 60,
      status: 'pending',
      paid: false,
    });

    const saved = await appointment.save();
    console.log('✅ Dummy appointment created:', saved._id.toString());
  } catch (err) {
    console.error('❌ Error inserting dummy appointment:', err);
  } finally {
    mongoose.disconnect();
  }
};

insertDummyAppointment();
