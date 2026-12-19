import 'dotenv/config';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import bcrypt from 'bcryptjs';
import User from '../models/User.js';
import { connectDB, disconnectDB } from '../config/db.js';

export async function seedDatabase() {
  const adminEmail = (process.env.ADMIN_EMAIL || 'admin@smartstock.local')
    .toLowerCase()
    .trim();
  const adminPassword = process.env.ADMIN_PASSWORD || 'Admin@12345';

  let admin = await User.findOne({ email: adminEmail });
  if (!admin) {
    const hashedPassword = await bcrypt.hash(adminPassword, 12);
    admin = await User.create({
      name: 'SmartStock Admin',
      email: adminEmail,
      password: hashedPassword,
      role: 'admin',
      isVerified: true,
      isActive: true,
      phone: '+1-555-0100',
      address: '100 Warehouse Way, Tech Park',
    });
    console.log(`Seeded admin: ${adminEmail}`);
  }
}

const isDirectRun =
  process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);

if (isDirectRun) {
  connectDB()
    .then(seedDatabase)
    .then(async () => {
      await disconnectDB();
      process.exit(0);
    })
    .catch(async (err) => {
      console.error('Seed failed:', err);
      await disconnectDB();
      process.exit(1);
    });
}
