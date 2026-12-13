// Database tests run against your MongoDB server, in a separate database that is wiped.
import mongoose from 'mongoose';
import { env } from '../../src/config/env.js';

const TEST_DB = 'sprintdesk_test';

export async function connectTestDB() {
  await mongoose.connect(env.MONGODB_URI, { dbName: TEST_DB, serverSelectionTimeoutMS: 8000 });
  await clearTestDB();
}

export async function clearTestDB() {
  // Guard: never wipe anything except the test database.
  if (mongoose.connection.name !== TEST_DB) throw new Error('Refusing to wipe a non-test database');
  await mongoose.connection.dropDatabase();
  // Dropping removes indexes too; rebuild them so unique rules are enforced.
  await Promise.all(Object.values(mongoose.models).map((model) => model.createIndexes()));
}

export async function disconnectTestDB() {
  await clearTestDB();
  await mongoose.disconnect();
}
