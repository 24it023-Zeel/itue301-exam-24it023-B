const router = require('express').Router();
const Doctor = require('../models/Doctor');
const authGuard = require('../middleware/authGuard');
const authorize = require('../middleware/authorize');

router.get('/', async (req, res) => {
  const doctors = await Doctor.find().lean();
  res.json({ success: true, data: doctors });
});

router.patch('/:id', authGuard, authorize('doctor'), async (req, res) => {
  const doctor = await Doctor.findById(req.params.id);
  if (!doctor) return res.status(404).json({ success: false, message: 'Doctor not found' });
  doctor.isAvailable = !doctor.isAvailable;
  await doctor.save();
  res.json({ success: true, data: doctor });
});

module.exports = router;
