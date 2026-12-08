const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
  name: String,
  email: String,
  password: { type: String, select: false },
  phone: String,
  role: { type: String, default: 'patient' },
});

module.exports = mongoose.model('User', userSchema);
