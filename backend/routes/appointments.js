const router = require('express').Router();
const Appointment = require('../models/Appointment');
const Doctor = require('../models/Doctor');
const authGuard = require('../middleware/authGuard');
const authorize = require('../middleware/authorize');
const validateAppointment = require('../middleware/validateAppointment');

router.post('/', authGuard, authorize('patient'), validateAppointment, async (req, res) => {
  const { doctorId, date, timeSlot, visitType } = req.body;
  const appointment = await Appointment.create({
    appointmentNo: 'MS' + Date.now(),
    patientId: req.user.id,
    doctorId,
    date,
    timeSlot,
    visitType,
  });
  res.status(201).json({ success: true, data: appointment });
});

router.get('/my', authGuard, authorize('patient'), async (req, res) => {
  const list = await Appointment.find({ patientId: req.user.id });
  res.json({ success: true, data: list });
});

router.patch('/:id/cancel', authGuard, async (req, res) => {
  const appointment = await Appointment.findById(req.params.id);
  if (!appointment) return res.status(404).json({ success: false, message: 'Appointment not found' });
  if (String(appointment.patientId) !== req.user.id) {
    return res.status(403).json({ success: false, message: 'You can cancel only your own appointment' });
  }
  appointment.status = 'cancelled';
  await appointment.save();
  res.json({ success: true, data: appointment });
});

router.patch('/:id/status', authGuard, authorize('doctor'), async (req, res) => {
  const appointment = await Appointment.findById(req.params.id);
  if (!appointment) return res.status(404).json({ success: false, message: 'Appointment not found' });
  appointment.status = req.body?.status;
  await appointment.save();
  res.json({ success: true, data: appointment });
});

module.exports = router;
