import 'dotenv/config';
import app from './src/app.js';
import { connectDB } from './src/config/db.js';
import { seedDatabase } from './src/seed/seed.js';
import User from './src/models/User.js';

const PORT = process.env.PORT || 5000;

async function start() {
  const { usingMemoryDb } = await connectDB();
  if (usingMemoryDb) {
    await seedDatabase();
  } else {
    const adminEmail = (process.env.ADMIN_EMAIL || 'admin@smartstock.local')
      .toLowerCase()
      .trim();
    const adminExists = await User.exists({ email: adminEmail });
    if (!adminExists) {
      await seedDatabase();
    }
  }

  app.listen(PORT, () => {
    console.log(`API running on http://localhost:${PORT}`);
  });
}

start().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
