import mongoose from 'mongoose';
import argon2 from 'argon2';
import config from '@config/index';
import User from '@modules/users/schema';

const seedUsers = [
  {
    firstName: 'System',
    lastName: 'Admin',
    email: 'admin@webgenix.in',
    password: 'Admin@1234',
    role: 'director',
    isActive: true,
    isEmailVerified: true,
    department: 'Management',
    position: 'Director',
  },
  {
    firstName: 'Project',
    lastName: 'Manager',
    email: 'manager@webgenix.in',
    password: 'Manager@1234',
    role: 'manager',
    isActive: true,
    isEmailVerified: true,
    department: 'Engineering',
    position: 'Project Manager',
  },
  {
    firstName: 'John',
    lastName: 'Doe',
    email: 'employee@webgenix.in',
    password: 'Employee@1234',
    role: 'employee',
    isActive: true,
    isEmailVerified: true,
    department: 'Engineering',
    position: 'Developer',
  },
];

async function seed(): Promise<void> {
  try {
    await mongoose.connect(config.database.url);
    console.log('Connected to MongoDB');

    for (const userData of seedUsers) {
      const exists = await User.findOne({ email: userData.email });
      if (exists) {
        console.log(`Skipping ${userData.email} — already exists`);
        continue;
      }
      const hashedPassword = await argon2.hash(userData.password);
      await User.create({ ...userData, password: hashedPassword });
      console.log(`Created ${userData.role}: ${userData.email}`);
    }

    console.log('\nSeed complete. Credentials:');
    seedUsers.forEach((u) => {
      console.log(`  ${u.role.padEnd(10)} → ${u.email} / ${u.password}`);
    });
  } catch (err) {
    console.error('Seed failed:', err);
    process.exit(1);
  } finally {
    await mongoose.disconnect();
  }
}

seed();
