const router = require('express').Router();
const appointmentEvents = require('../events/appointmentEvents');
const Appointment = require('../models/Appointment');
const Doctor = require('../models/Doctor');
const authGuard = require('../middleware/authGuard');
const authorize = require('../middleware/authorize');
const validateAppointment = require('../middleware/validateAppointment');

const FLOW = ['booked', 'checked-in', 'in-consultation', 'completed'];

router.post('/', authGuard, authorize('patient'), validateAppointment, async (req, res) => {
  const { doctorId, date, timeSlot, visitType } = req.body;

  const doctor = await Doctor.findById(doctorId);
  if (!doctor || !doctor.isAvailable) {
    return res.status(400).json({ success: false, message: 'Doctor not found or not available' });
  }

  const clash = await Appointment.findOne({ doctorId, date, timeSlot, status: { $ne: 'cancelled' } });
  if (clash) {
    return res.status(409).json({ success: false, message: 'This time slot is already booked' });
  }

  // fee is calculated on the server; any fee sent by the client is ignored
  const fee = Math.round(doctor.consultationFee * (visitType === 'video' ? 0.8 : 1));
  const appointmentNo = `MS${Date.now()}${Math.floor(100 + Math.random() * 900)}`;

  const appointment = await Appointment.create({
    appointmentNo, patientId: req.user.id, doctorId, date, timeSlot, visitType, fee,
  });

  // not awaited: the response does not wait for the reminder
  appointmentEvents.emit('appointment-booked', {
    appointmentNo,
    doctorName: doctor.name,
    date: date.toISOString().slice(0, 10),
    timeSlot,
  });

  res.status(201).json({ success: true, data: appointment });
});

router.get('/my', authGuard, authorize('patient'), async (req, res) => {
  const list = await Appointment.find({ patientId: req.user.id })
    .sort({ date: -1 })
    .populate('doctorId', 'name specialization');
  res.json({ success: true, data: list });
});

router.patch('/:id/cancel', authGuard, async (req, res) => {
  const appointment = await Appointment.findById(req.params.id);
  if (!appointment) return res.status(404).json({ success: false, message: 'Appointment not found' });
  if (String(appointment.patientId) !== req.user.id) {
    return res.status(403).json({ success: false, message: 'You can cancel only your own appointment' });
  }
  if (appointment.status !== 'booked') {
    return res.status(400).json({ success: false, message: 'Only booked appointments can be cancelled' });
  }
  appointment.status = 'cancelled';
  await appointment.save();
  await appointment.populate('doctorId', 'name specialization'); // card needs the doctor name
  res.json({ success: true, data: appointment });
});

router.patch('/:id/status', authGuard, authorize('doctor'), async (req, res) => {
  const appointment = await Appointment.findById(req.params.id);
  if (!appointment) return res.status(404).json({ success: false, message: 'Appointment not found' });

  const current = FLOW.indexOf(appointment.status); // -1 when cancelled
  const next = current === -1 ? undefined : FLOW[current + 1];
  if (!next || req.body?.status !== next) {
    return res.status(400).json({
      success: false,
      message: next ? `Next allowed status is ${next}` : `Cannot change a ${appointment.status} appointment`,
    });
  }

  appointment.status = next;
  await appointment.save();
  res.json({ success: true, data: appointment });
});

module.exports = router;
