import mongoose from 'mongoose';
import dotenv from 'dotenv';
import Lawyer from '../../models/user/Lawyer.js';

dotenv.config();

const DAYS = ['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];

function wrapValue(value) {
  if (typeof value === 'boolean') {
    return { available: value, startTime: null, endTime: null };
  }
  if (typeof value === 'object' && value !== null) {
    const available = typeof value.available === 'boolean' ? value.available : false;
    const startTime = typeof value.startTime === 'string' ? value.startTime : null;
    const endTime = typeof value.endTime === 'string' ? value.endTime : null;
    return { available, startTime, endTime };
  }
  return { available: false, startTime: null, endTime: null };
}

async function migrate() {
  const uri = process.env.MONGO_URI || process.env.MONGODB_URI || 'mongodb://localhost:27017/advocateus';
  await mongoose.connect(uri, { dbName: process.env.MONGO_DB || undefined });
  console.log('Connected to MongoDB');

  const cursor = Lawyer.find({}, { _id: 1, weeklyAvailability: 1 }).cursor();
  let updated = 0;
  let inspected = 0;

  for (let doc = await cursor.next(); doc != null; doc = await cursor.next()) {
    inspected += 1;
    const wa = doc.weeklyAvailability || {};

    // Detect if already migrated: check if any day has an object with available key
    let alreadyMigrated = false;
    for (const d of DAYS) {
      const v = wa.get ? wa.get(d) : wa[d];
      if (v && typeof v === 'object' && Object.prototype.hasOwnProperty.call(v, 'available')) {
        alreadyMigrated = true;
        break;
      }
    }
    if (alreadyMigrated) continue;

    const newMap = {};
    for (const d of DAYS) {
      const v = wa.get ? wa.get(d) : wa[d];
      newMap[d] = wrapValue(v);
    }

    await Lawyer.updateOne({ _id: doc._id }, { $set: { weeklyAvailability: newMap } });
    updated += 1;
    if (updated % 50 === 0) console.log(`Migrated ${updated} lawyer documents...`);
  }

  console.log(`Inspection complete. Documents inspected: ${inspected}. Updated: ${updated}.`);
  await mongoose.disconnect();
  console.log('Disconnected. Migration finished.');
}

if (process.argv[1] && process.argv[1].includes('convertWeeklyAvailabilityToTimed.js')) {
  migrate().catch(err => {
    console.error('Migration failed:', err);
    process.exit(1);
  });
}

export default migrate;


