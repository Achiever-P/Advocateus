// Load environment variables FIRST, before any other imports





// // Load environment variables


// // Load both .env files - local takes precedence


// Conditionally load .env files ONLY in non-production environments
// if (process.env.NODE_ENV !== 'production') {
//   console.log('🔍 Development mode detected, loading .env files...');
//   const __filename = fileURLToPath(import.meta.url);
//   const __dirname = path.dirname(__filename);

//   const envPath = path.resolve(__dirname, '../../.env');
//   const localEnvPath = path.resolve(__dirname, '.env');

//   // Load both .env files - local takes precedence
// dotenv.config({ path: envPath });
// dotenv.config({ path: localEnvPath });
// }

// =================================================================
// ENVIRONMENT GUARD CLAUSE
// This block MUST be the first thing to run.
// =================================================================
// import dotenv from 'dotenv';
// import path from 'path';
// import { fileURLToPath } from 'url';

// console.log(`--- Application Starting ---`);
// console.log(`Initial NODE_ENV: ${process.env.NODE_ENV}`);

// if (process.env.NODE_ENV !== 'production') {
//   console.log('✅ Development mode detected. Loading .env file.');
//   const __filename = fileURLToPath(import.meta.url);
//   const __dirname = path.dirname(__filename);
//   dotenv.config({ path: path.resolve(__dirname, '../../.env') });
// } else {
//   console.log('✅ Production mode detected. Skipping .env file.');
// }

// // Final check
// console.log(`MONGODB_URI is set: ${!!process.env.MONGODB_URI}`);
// console.log(`GMAIL_USER is set: ${!!process.env.GMAIL_USER}`);

// if (process.env.NODE_ENV === 'production' && !process.env.MONGODB_URI) {
//   console.error(
//     '❌ FATAL ERROR: In production mode, but MONGODB_URI is not defined.'
//   );
//   console.error(
//     '❌ This indicates a problem with the environment variables provided by the host.'
//   );
//   process.exit(1); // Exit immediately with an error code
// }
// =================================================================
// END GUARD CLAUSE
// =================================================================

// Debug: Check if Gmail variables are loaded
// console.log('🔍 Environment Variables Check:');
// console.log('GMAIL_USER:', process.env.GMAIL_USER || 'NOT LOADED');
// console.log(
//   'GMAIL_APP_PASSWORD:',
//   process.env.GMAIL_APP_PASSWORD ? 'LOADED' : 'NOT LOADED'
// );
// console.log('EMAIL_FROM:', process.env.EMAIL_FROM || 'NOT LOADED');

// NOW import other modules after env vars are loaded

// import { setupSocketServer } from "./services/socketService.js";

//Initialze socket.io
// setupSocketServer(server);

import { fileURLToPath } from 'url';
import path from 'path';
import dotenv from 'dotenv';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

console.log(`--- Application Starting ---`);
console.log(`Initial NODE_ENV: ${process.env.NODE_ENV}`);

// Only load .env in development
if (process.env.NODE_ENV !== 'production') {
  console.log('✅ Development mode detected. Loading .env files...');
  const envPath = path.resolve(__dirname, '../../.env'); // root .env
  const localEnvPath = path.resolve(__dirname, '.env');  // backend folder .env
  dotenv.config({ path: envPath });
  dotenv.config({ path: localEnvPath });
} else {
  console.log('✅ Production mode detected. Skipping .env files.');
}

// Final sanity check for required env vars
if (!process.env.MONGODB_URI) {
  console.error('❌ MONGODB_URI is not defined. Exiting...');
  process.exit(1);
}


import { server } from './app.js';
import connectDB, { closeConnection } from './config/database.js';
import { startCaseSync } from './jobs/legal/syncCases.js';

const PORT = process.env.PORT || 5001;

connectDB()
  .then(async () => {
    server.listen(PORT, () => console.log(`Server running on port ${PORT}`));
    try {
      await startCaseSync();
      console.log('🔄 Case sync job started');
    } catch (err) {
      console.error('❌ Failed to start case sync:', err);
    }
  })
  .catch((err) => {
    console.error('DB connection failed:', err);
    process.exit(1);
  });

// Graceful shutdown
process.on('SIGINT', async () => {
  console.log('SIGINT received, shutting down...');
  server.close(async () => {
    await closeConnection();
    console.log('Server & DB closed.');
    process.exit(0);
  });
});
