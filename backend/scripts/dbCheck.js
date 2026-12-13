// Confirms MONGODB_URI works: writes a document, reads it back, then removes it.
import mongoose from 'mongoose';
import { connectDB, disconnectDB } from '../src/config/db.js';
import { env } from '../src/config/env.js';

try {
  await connectDB(env.MONGODB_URI);
  const checks = mongoose.connection.collection('connection_checks');
  const { insertedId } = await checks.insertOne({ at: new Date() });
  const found = await checks.findOne({ _id: insertedId });
  await checks.deleteOne({ _id: insertedId });
  if (!found) throw new Error('the test document could not be read back');
  console.log('OK: connected, wrote, read and deleted a test document');
} catch (error) {
  console.error(`Database check failed: ${error.message}`);
  process.exitCode = 1;
} finally {
  await disconnectDB();
}
