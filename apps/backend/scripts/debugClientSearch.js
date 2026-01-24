import dotenv from 'dotenv';
import mongoose from 'mongoose';
import { dirname } from 'path';
import { fileURLToPath } from 'url';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Connect to MongoDB
mongoose.connect(
  process.env.MONGODB_URI || 'mongodb://localhost:27017/advocateus',
  {
    useNewUrlParser: true,
    useUnifiedTopology: true,
  }
);

// Import models
import Client from '../models/legal/Client.js';
import User from '../models/user.js';

async function debugClientSearch() {
  try {
    console.log('🔍 DEBUGGING: Finding all clients...');

    // Find all clients
    const allClients = await Client.find({});
    console.log(`📊 Total clients found: ${allClients.length}`);

    if (allClients.length > 0) {
      console.log('\n📋 All clients:');
      console.log('='.repeat(80));

      for (const client of allClients) {
        console.log(`📋 Client ID: ${client._id}`);
        console.log(`   Name: ${client.name}`);
        console.log(`   Email: ${client.email}`);
        console.log(`   Phone: ${client.phone}`);
        console.log(`   User ID: ${client.userId || 'NOT SET'}`);
        console.log('   ' + '-'.repeat(40));
      }
    }

    console.log('\n🔍 DEBUGGING: Finding all users with role "client"...');
    const clientUsers = await User.find({ role: 'client' });
    console.log(`📊 Total client users found: ${clientUsers.length}`);

    if (clientUsers.length > 0) {
      console.log('\n👤 All client users:');
      console.log('='.repeat(80));

      for (const user of clientUsers) {
        console.log(`👤 User ID: ${user._id}`);
        console.log(`   Name: ${user.name}`);
        console.log(`   Email: ${user.email}`);
        console.log(`   Role: ${user.role}`);
        console.log('   ' + '-'.repeat(40));
      }
    }

    console.log('\n🔍 DEBUGGING: Searching for specific email...');

    // Try different search approaches
    const emailVariations = [
      'clienttest01@gmail.com',
      'clienttest01@GMAIL.COM',
      'clienttest01@gmail.com'.toLowerCase(),
      'clienttest01@gmail.com'.toUpperCase(),
    ];

    for (const email of emailVariations) {
      console.log(`\n🔍 Searching for: "${email}"`);

      const client = await Client.findOne({ email: email });
      const user = await User.findOne({ email: email });

      if (client) {
        console.log(
          `✅ Found CLIENT: ${client._id} - ${client.name} - ${client.email}`
        );
      } else {
        console.log(`❌ No CLIENT found for: ${email}`);
      }

      if (user) {
        console.log(
          `✅ Found USER: ${user._id} - ${user.name} - ${user.email}`
        );
      } else {
        console.log(`❌ No USER found for: ${email}`);
      }
    }
  } catch (error) {
    console.error('❌ Error:', error);
  } finally {
    mongoose.connection.close();
    console.log('🔌 Database connection closed');
  }
}

// Run the script
debugClientSearch();
