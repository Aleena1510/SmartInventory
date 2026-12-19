import mongoose from 'mongoose';
import { MongoMemoryReplSet } from 'mongodb-memory-server';

let replSet = null;
let usingMemoryDb = false;

export async function connectDB() {
  const uri = process.env.MONGO_URI?.trim();

  if (uri) {
    await mongoose.connect(uri);
    usingMemoryDb = false;
    console.log('Connected to MongoDB');
    return { usingMemoryDb };
  }

  console.log(
    'MONGO_URI not set — starting in-memory MongoDB replica set (data resets on restart)'
  );
  replSet = await MongoMemoryReplSet.create({
    replSet: { count: 1, storageEngine: 'wiredTiger' },
  });
  const memUri = replSet.getUri();
  await mongoose.connect(memUri);
  usingMemoryDb = true;
  console.log('Connected to in-memory MongoDB replica set');
  return { usingMemoryDb };
}

export async function disconnectDB() {
  await mongoose.disconnect();
  if (replSet) {
    await replSet.stop();
    replSet = null;
  }
}

export function isUsingMemoryDb() {
  return usingMemoryDb;
}
