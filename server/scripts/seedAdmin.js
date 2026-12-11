import 'dotenv/config';
import dns from 'node:dns';
import bcrypt from 'bcrypt';
import mongoose from 'mongoose';
import connectDB from '../config/db.js';
import User from '../models/User.js';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const SALT_ROUNDS = 10;
const MIN_PASSWORD_LENGTH = 8;
const MAX_BCRYPT_BYTES = 72;

/**
 * Validates ADMIN_NAME, ADMIN_EMAIL, and ADMIN_PASSWORD from environment variables
 * before opening a database connection.
 */
const getValidatedAdminConfig = () => {
  const adminName = process.env.ADMIN_NAME;
  const adminEmail = process.env.ADMIN_EMAIL;
  const adminPassword = process.env.ADMIN_PASSWORD;

  if (typeof adminName !== 'string' || !adminName.trim()) {
    throw new Error('ADMIN_NAME is required in environment variables.');
  }

  if (typeof adminEmail !== 'string' || !adminEmail.trim()) {
    throw new Error('ADMIN_EMAIL is required in environment variables.');
  }

  const normalizedEmail = adminEmail.trim().toLowerCase();
  if (!EMAIL_REGEX.test(normalizedEmail)) {
    throw new Error('ADMIN_EMAIL must be a valid email address.');
  }

  if (typeof adminPassword !== 'string' || adminPassword.length < MIN_PASSWORD_LENGTH) {
    throw new Error(`ADMIN_PASSWORD must be at least ${MIN_PASSWORD_LENGTH} characters long.`);
  }

  if (Buffer.byteLength(adminPassword, 'utf8') > MAX_BCRYPT_BYTES) {
    throw new Error(`ADMIN_PASSWORD must not exceed ${MAX_BCRYPT_BYTES} bytes.`);
  }

  return {
    name: adminName.trim(),
    email: normalizedEmail,
    password: adminPassword,
  };
};

const seedAdmin = async () => {
  const { name, email, password } = getValidatedAdminConfig();

  // Fix Node.js DNS SRV resolution issues on Windows when connecting to MongoDB Atlas.
  if (process.env.MONGO_URI?.startsWith('mongodb+srv://')) {
    dns.setServers(['1.1.1.1', '8.8.8.8']);
  }

  try {
    await connectDB();

    const existingUser = await User.findOne({ email });

    if (existingUser) {
      if (existingUser.role === 'admin') {
        console.log(`Administrator account already exists for ${existingUser.email}.`);
        return;
      }

      // Refuse to silently promote an existing regular user to administrator.
      console.error(
        `Conflict: ${existingUser.email} already belongs to a user with role "${existingUser.role}". Admin was not created.`,
      );
      process.exitCode = 1;
      return;
    }

    const hashedPassword = await bcrypt.hash(password, SALT_ROUNDS);

    const adminUser = await User.create({
      name,
      email,
      password: hashedPassword,
      role: 'admin',
    });

    console.log(`Administrator account created: ${adminUser.email} (role: ${adminUser.role})`);
  } finally {
    if (mongoose.connection.readyState !== 0) {
      await mongoose.connection.close();
    }
  }
};

seedAdmin().catch((error) => {
  console.error(`Admin seed failed: ${error.message}`);
  process.exitCode = 1;
});
