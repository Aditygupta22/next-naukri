import env from '../config/env.js';
import { connectDB } from '../config/db.js';
import { syncModels, User } from '../models/index.js';
import { hashPassword } from '../utils/hash.js';

const seedAdmin = async () => {
  try {
    await connectDB();
    await syncModels();

    const existing = await User.unscoped().findOne({
      where: { email: env.admin.email },
    });

    if (existing) {
      console.log(`Admin already exists: ${env.admin.email}`);
      process.exit(0);
    }

    const password = await hashPassword(env.admin.password);
    await User.create({
      email: env.admin.email,
      password,
      role: 'admin',
      isEmailVerified: true,
      status: 'active',
    });

    console.log(`Admin created: ${env.admin.email}`);
    process.exit(0);
  } catch (error) {
    console.error('Seed failed:', error.message);
    process.exit(1);
  }
};

seedAdmin();
