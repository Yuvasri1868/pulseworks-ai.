// Usage: npm run seed:admin   (or: node scripts/seedAdmin.js email password)
require('dotenv').config();
const mongoose = require('mongoose');
const User = require('../models/User');

(async () => {
  const email = (process.argv[2] || 'admin@pulseworks.com').toLowerCase();
  const password = process.argv[3] || 'Admin@123';
  await mongoose.connect(process.env.MONGO_URI);
  const user = await User.findOne({ email });
  if (user) {
    user.role = 'admin';
    await user.save();
    console.log(`Existing user ${email} promoted to admin`);
  } else {
    await User.create({ name: 'Admin', email, password, role: 'admin' });
    console.log(`Admin created: ${email} / ${password}`);
  }
  await mongoose.disconnect();
})();
