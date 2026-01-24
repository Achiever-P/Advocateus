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

async function fixClientUserIdFinal() {
  try {
    console.log('🔍 Finding client by ID: 687bfaa9a0f1c10c976eeb80');

    // Find the client by ID
    const client = await Client.findById('687bfaa9a0f1c10c976eeb80');
    if (!client) {
      console.log('❌ Client not found with ID: 687bfaa9a0f1c10c976eeb80');
      return;
    }

    console.log('✅ Found client:', {
      _id: client._id,
      email: client.email,
      name: client.name,
      currentUserId: client.userId || 'NOT SET',
    });

    console.log('🔍 Finding user by ID: 687027a9d3efe456d16d873a');

    // Find the user by ID
    const user = await User.findById('687027a9d3efe456d16d873a');
    if (!user) {
      console.log('❌ User not found with ID: 687027a9d3efe456d16d873a');
      return;
    }

    console.log('✅ Found user:', {
      _id: user._id,
      email: user.email,
      role: user.role,
      name: user.name,
    });

    // Verify they have the same email
    if (client.email !== user.email) {
      console.log('❌ Email mismatch!');
      console.log(`   Client email: ${client.email}`);
      console.log(`   User email: ${user.email}`);
      return;
    }

    console.log('✅ Email match confirmed');

    // Update the client's userId
    console.log('🔄 Adding userId field to client document...');
    const result = await Client.updateOne(
      { _id: client._id },
      { $set: { userId: user._id } }
    );

    if (result.modifiedCount > 0) {
      console.log('✅ Successfully added userId to client document');

      // Verify the update
      const updatedClient = await Client.findById(client._id);
      console.log('🔍 Updated client:', {
        _id: updatedClient._id,
        email: updatedClient.email,
        name: updatedClient.name,
        userId: updatedClient.userId,
      });

      console.log('\n🎉 SUCCESS! Client and User are now linked:');
      console.log(`   Client ID: ${updatedClient._id}`);
      console.log(`   User ID: ${updatedClient.userId}`);
      console.log(`   Email: ${updatedClient.email}`);
      console.log(`   Name: ${updatedClient.name}`);

      console.log('\n🚀 Now your chat should work!');
      console.log('   - Attorney can open chat with this client');
      console.log('   - Client can chat with their attorney');
      console.log('   - Both will use the same chat thread');
    } else {
      console.log('❌ No changes made to client');
    }
  } catch (error) {
    console.error('❌ Error:', error);
  } finally {
    mongoose.connection.close();
    console.log('🔌 Database connection closed');
  }
}

// Run the script
fixClientUserIdFinal();
