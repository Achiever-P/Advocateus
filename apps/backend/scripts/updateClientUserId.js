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

async function updateClientUserId() {
  try {
    console.log('🔍 Finding client with email: clienttest01@gmail.com');

    // Find the client
    const client = await Client.findOne({ email: 'clienttest01@gmail.com' });
    if (!client) {
      console.log('❌ Client not found with email: clienttest01@gmail.com');
      return;
    }

    console.log('✅ Found client:', {
      _id: client._id,
      email: client.email,
      name: client.name,
      currentUserId: client.userId || 'NOT SET',
    });

    // Find the user
    const user = await User.findOne({ email: 'clienttest01@gmail.com' });
    if (!user) {
      console.log('❌ User not found with email: clienttest01@gmail.com');
      return;
    }

    console.log('✅ Found user:', {
      _id: user._id,
      email: user.email,
      role: user.role,
      name: user.name,
    });

    // Update the client's userId
    console.log('🔄 Updating client userId...');
    const result = await Client.updateOne(
      { _id: client._id },
      { $set: { userId: user._id } }
    );

    if (result.modifiedCount > 0) {
      console.log('✅ Successfully updated client userId');

      // Verify the update
      const updatedClient = await Client.findById(client._id);
      console.log('🔍 Updated client:', {
        _id: updatedClient._id,
        email: updatedClient.email,
        name: updatedClient.name,
        userId: updatedClient.userId,
      });

      console.log('\n🎉 SUCCESS! Now the client and user are linked:');
      console.log(`   Client ID: ${updatedClient._id}`);
      console.log(`   User ID: ${updatedClient.userId}`);
      console.log(`   Email: ${updatedClient.email}`);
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
updateClientUserId();
