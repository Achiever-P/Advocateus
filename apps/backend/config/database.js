import mongoose from 'mongoose';

// Connection options
const options = {
  useNewUrlParser: true,
  useUnifiedTopology: true,
  serverSelectionTimeoutMS: 5000, // Timeout after 5s instead of 30s
  socketTimeoutMS: 45000, // Close sockets after 45s of inactivity
  family: 4, // Use IPv4, skip trying IPv6
  maxPoolSize: 10, // Maintain up to 10 socket connections
  minPoolSize: 5, // Maintain at least 5 socket connections
  retryWrites: true,
  retryReads: true,
};

// Connection state tracking
let isConnected = false;
let retryCount = 0;
const MAX_RETRIES = 5;
const RETRY_INTERVAL = 5000; // 5 seconds

const connectDB = async () => {
  if (isConnected) {
    console.log('Using existing database connection');
    return;
  }

  try {
    // Get MongoDB URI from environment variables
    const mongoURI = process.env.MONGODB_URI;
    if (!mongoURI) {
      throw new Error('MONGODB_URI is not defined in environment variables');
    }

    // Attempt to connect
    const conn = await mongoose.connect(mongoURI, options);

    // Connection successful
    isConnected = true;
    retryCount = 0;
    console.log(`MongoDB Connected: ${conn.connection.host}`);

    // Handle connection events
    mongoose.connection.on('error', (err) => {
      console.error('MongoDB connection error:', err);
      isConnected = false;
      handleReconnect();
    });

    mongoose.connection.on('disconnected', () => {
      console.log('MongoDB disconnected');
      isConnected = false;
      handleReconnect();
    });

    mongoose.connection.on('reconnected', () => {
      console.log('MongoDB reconnected');
      isConnected = true;
      retryCount = 0;
    });
  } catch (error) {
    console.error(`Error connecting to MongoDB: ${error.message}`);
    isConnected = false;
    handleReconnect();
    // Don't exit process in development
    if (process.env.NODE_ENV === 'production') {
      process.exit(1);
    }
  }
};

// Reconnection handler
const handleReconnect = () => {
  if (retryCount < MAX_RETRIES) {
    retryCount++;
    console.log(`Attempting to reconnect (${retryCount}/${MAX_RETRIES})...`);
    setTimeout(connectDB, RETRY_INTERVAL);
  } else {
    console.error(
      'Max reconnection attempts reached. Please check your MongoDB connection.'
    );
    if (process.env.NODE_ENV === 'production') {
      process.exit(1);
    }
  }
};

// Graceful shutdown
const closeConnection = async () => {
  if (isConnected) {
    try {
      await mongoose.connection.close();
      console.log('MongoDB connection closed');
      isConnected = false;
    } catch (error) {
      console.error('Error closing MongoDB connection:', error);
    }
  }
};

// Handle application shutdown
process.on('SIGINT', async () => {
  await closeConnection();
  process.exit(0);
});

process.on('SIGTERM', async () => {
  await closeConnection();
  process.exit(0);
});

export default connectDB;
export { closeConnection };
