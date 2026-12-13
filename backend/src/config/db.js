import mongoose from 'mongoose';

export async function connectDB(uri) {
  // Drop query filter fields that are not part of the schema.
  mongoose.set('strictQuery', true);
  await mongoose.connect(uri, { serverSelectionTimeoutMS: 8000 });
  return mongoose.connection;
}

export const disconnectDB = () => mongoose.disconnect();
