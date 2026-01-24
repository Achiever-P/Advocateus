import admin from 'firebase-admin';
import fs from 'fs';
import path from 'path';

const servicePath = path.resolve('firebase-service-account.json');

if (!fs.existsSync(servicePath)) {
  throw new Error(
    `❌ firebase-service-account.json not found at ${servicePath}`
  );
}

const raw = fs.readFileSync(servicePath, 'utf8');
if (!raw || raw.trim() === 'undefined') {
  throw new Error('❌ firebase-service-account.json is empty or invalid');
}

const serviceAccount = JSON.parse(raw);

if (!admin.apps.length) {
  admin.initializeApp({
    credential: admin.credential.cert(serviceAccount),
  });
}

export default admin; // Export the initialized admin instance
