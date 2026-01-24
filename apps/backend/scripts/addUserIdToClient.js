import dotenv from 'dotenv';
import mongoose from 'mongoose';

dotenv.config();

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

async function addUserIdToClient() {
  try {
    console.log('🔍 Finding client by ID: 687bfaa9a0f1c10c976eeb80');

    // Find the client by ID
    const client = await Client.findById('687bfaa9a0f1c10c976eeb80');
    if (!client) {
      console.log('❌ Client not found');
      return;
    }

    console.log('✅ Found client:', {
      _id: client._id,
      email: client.email,
      name: client.name,
    });

    // Add userId field to client document
    console.log('🔄 Adding userId field...');
    const result = await Client.updateOne(
      { _id: '687bfaa9a0f1c10c976eeb80' },
      { $set: { userId: '687027a9d3efe456d16d873a' } }
    );

    if (result.modifiedCount > 0) {
      console.log('✅ Successfully added userId to client');

      // Verify the update
      const updatedClient = await Client.findById('687bfaa9a0f1c10c976eeb80');
      console.log('🔍 Updated client:', {
        _id: updatedClient._id,
        email: updatedClient.email,
        name: updatedClient.name,
        userId: updatedClient.userId,
      });

      console.log('\n🎉 SUCCESS! Client now has userId field');
    } else {
      console.log('❌ No changes made');
    }
  } catch (error) {
    console.error('❌ Error:', error);
  } finally {
    mongoose.connection.close();
    console.log('🔌 Database connection closed');
  }
}

// Run the script
addUserIdToClient();
