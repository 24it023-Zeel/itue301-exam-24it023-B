require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcrypt');
const Doctor = require('./models/Doctor');
const User = require('./models/User');

async function seed() {
  await mongoose.connect(process.env.MONGO_URI);

  await Doctor.deleteMany({});
  await Doctor.insertMany([
    { name: 'Dr. Asha Mehta', specialization: 'Cardiology', consultationFee: 800 },
    { name: 'Dr. Ravi Shah', specialization: 'Dermatology', consultationFee: 500 },
    { name: 'Dr. Neha Patel', specialization: 'Orthopedics', consultationFee: 600, isAvailable: false },
  ]);

  // doctor login account (role set directly in the database)
  await User.findOneAndUpdate(
    { email: 'doctor@medislot.com' },
    { name: 'Dr. Asha Mehta', password: await bcrypt.hash('doctor123', 10), phone: '9876543210', role: 'doctor' },
    { upsert: true }
  );

  console.log('Seeded 3 doctors and 1 doctor login (doctor@medislot.com / doctor123)');
  await mongoose.disconnect();
}

seed();
