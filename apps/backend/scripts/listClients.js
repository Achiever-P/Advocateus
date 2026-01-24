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

async function listClients() {
  try {
    console.log('🔍 Listing all clients...');

    // Find all clients
    const clients = await Client.find({});

    if (clients.length === 0) {
      console.log('❌ No clients found in database');
      return;
    }

    console.log(`✅ Found ${clients.length} clients:`);
    console.log('='.repeat(80));

    for (const client of clients) {
      console.log(`📋 Client ID: ${client._id}`);
      console.log(`   Name: ${client.firstName} ${client.lastName}`);
      console.log(`   Email: ${client.email}`);
      console.log(`   Phone: ${client.phone}`);
      console.log(`   User ID: ${client.userId || 'NOT SET'}`);
      console.log('   ' + '-'.repeat(40));
    }

    console.log('\n🔍 Listing all users with role "client"...');
    const clientUsers = await User.find({ role: 'client' });

    if (clientUsers.length === 0) {
      console.log('❌ No users with role "client" found');
      return;
    }

    console.log(`✅ Found ${clientUsers.length} client users:`);
    console.log('='.repeat(80));

    for (const user of clientUsers) {
      console.log(`👤 User ID: ${user._id}`);
      console.log(`   Email: ${user.email}`);
      console.log(`   Role: ${user.role}`);
      console.log('   ' + '-'.repeat(40));
    }
  } catch (error) {
    console.error('❌ Error:', error);
  } finally {
    mongoose.connection.close();
    console.log('🔌 Database connection closed');
  }
}

// Run the script
listClients();
