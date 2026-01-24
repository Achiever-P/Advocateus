import mongoose from 'mongoose';
import Lawyer from '../models/legal/Lawyer.js';
import LawFirm from '../models/legal/LawFirm.js';
import dotenv from 'dotenv';

dotenv.config();

const MONGODB_URI =
  process.env.MONGODB_URI || 'mongodb://localhost:27017/advocateus';

const createSampleLawyer = async () => {
  try {
    // Connect to MongoDB
    await mongoose.connect(MONGODB_URI);
    console.log('✅ Connected to MongoDB');

    // Find or create a firm
    let firm = await LawFirm.findOne();
    if (!firm) {
      firm = new LawFirm({
        name: 'Sample Law Firm',
      });
      await firm.save();
      console.log('✅ Created sample firm');
    } else {
      console.log('✅ Found existing firm');
    }

    // Check if lawyer already exists
    const existingLawyer = await Lawyer.findOne({
      email: 'lawyer@samplelawfirm.com',
    });
    if (existingLawyer) {
      console.log('✅ Lawyer already exists:', existingLawyer.name);
      return existingLawyer;
    }

    // Create sample lawyer
    const lawyer = new Lawyer({
      firmId: firm._id,
      name: 'Lawyer One',
      email: 'lawyer@samplelawfirm.com',
      phone: '+1234567891',
      specialization: 'Criminal Law',
      experienceYears: 5,
      profilePicture: '',
    });

    await lawyer.save();
    console.log('✅ Created sample lawyer:', lawyer.name);

    return lawyer;
  } catch (error) {
    console.error('❌ Error creating sample lawyer:', error);
  } finally {
    await mongoose.disconnect();
    console.log('✅ Disconnected from MongoDB');
  }
};

// Run the script
createSampleLawyer();
