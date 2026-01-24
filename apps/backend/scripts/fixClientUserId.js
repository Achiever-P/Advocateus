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

async function fixClientUserId() {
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
      currentUserId: client.userId,
    });

    // Find the user with this email
    const user = await User.findOne({ email: 'clienttest01@gmail.com' });
    if (!user) {
      console.log('❌ User not found with email: clienttest01@gmail.com');
      return;
    }

    console.log('✅ Found user:', {
      _id: user._id,
      email: user.email,
      role: user.role,
    });

    // Update the client's userId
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
        userId: updatedClient.userId,
      });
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
fixClientUserId();
