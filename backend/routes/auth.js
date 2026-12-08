const router = require('express').Router();
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const User = require('../models/User');

const publicUser = (u) => ({ id: u._id, name: u.name, email: u.email, phone: u.phone, role: u.role });

// Express 5 forwards errors from async handlers to the global error handler
router.post('/register', async (req, res) => {
  const { name, email, password, phone } = req.body || {};
  if (!name || !email || !password || !phone) {
    return res.status(400).json({ success: false, message: 'name, email, password and phone are required' });
  }
  if (await User.findOne({ email: String(email).toLowerCase() })) {
    return res.status(409).json({ success: false, message: 'Email already registered' });
  }
  const hash = await bcrypt.hash(String(password), 10);
  // role is never taken from the client
  const user = await User.create({ name, email: String(email).toLowerCase(), password: hash, phone, role: 'patient' });
  res.status(201).json({ success: true, data: publicUser(user) });
});

router.post('/login', async (req, res) => {
  const { email, password } = req.body || {};
  if (!email || !password) {
    return res.status(400).json({ success: false, message: 'email and password are required' });
  }
  const user = await User.findOne({ email: String(email).toLowerCase() }).select('+password');
  if (!user || !(await bcrypt.compare(String(password), user.password))) {
    return res.status(401).json({ success: false, message: 'Invalid email or password' });
  }
  const token = jwt.sign({ id: user._id, role: user.role }, process.env.JWT_SECRET, { expiresIn: '1h' });
  res.json({ success: true, token, user: publicUser(user) });
});

module.exports = router;
