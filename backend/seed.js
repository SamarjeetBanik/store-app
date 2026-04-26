// seed.js — run once with: npm run seed
// This script connects to MongoDB, clears any existing users and products,
// then inserts two default accounts and five sample products so the app
// has data to work with immediately after setup.

const mongoose = require('mongoose');
const bcrypt   = require('bcryptjs');
const dotenv   = require('dotenv');

dotenv.config();

const User    = require('./models/User');
const Product = require('./models/Product');

async function seed() {
  await mongoose.connect(process.env.MONGO_URI);
  console.log('✅ Connected to MongoDB');

  // Wipe existing data so the script is safely re-runnable
  await User.deleteMany({});
  await Product.deleteMany({});
  console.log('🗑  Cleared existing users and products');

  // Hash passwords before storing — never store plain text
  const adminPassword = await bcrypt.hash('admin123', 10);
  const userPassword  = await bcrypt.hash('user123',  10);
  const bitiPassword  = await bcrypt.hash('biti123',  10);

  await User.insertMany([
    { username: 'admin', password: adminPassword, role: 'admin' },
    { username: 'user',  password: userPassword,  role: 'user'  },
    { username: 'biti',  password: bitiPassword,  role: 'user'  }
  ]);
  console.log('👤 Created users: admin / user / biti');

  await Product.insertMany([
    { name: 'Apple',       price: 1.99 },
    { name: 'Banana',      price: 0.99 },
    { name: 'Orange',      price: 2.49 },
    { name: 'Mango',       price: 3.99 },
    { name: 'Grapes',      price: 4.49 },
    { name: 'Strawberry',  price: 5.99 },
    { name: 'Watermelon',  price: 6.49 }
  ]);
  console.log('📦 Created 7 sample products');

  console.log('\n✅ Seed complete!');
  console.log('   Login credentials:');
  console.log('   Admin → username: admin  | password: admin123');
  console.log('   User  → username: user   | password: user123');
  console.log('   Biti  → username: biti   | password: biti123');
  process.exit(0);
}

seed().catch((err) => {
  console.error('❌ Seed failed:', err.message);
  process.exit(1);
});
