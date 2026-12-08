const mongoose = require('mongoose');

const appointmentSchema = new mongoose.Schema({
  appointmentNo: String,
  patientId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  doctorId: { type: mongoose.Schema.Types.ObjectId, ref: 'Doctor' },
  date: Date,
  timeSlot: String,
  visitType: String,
  fee: Number,
  status: { type: String, default: 'booked' },
});

module.exports = mongoose.model('Appointment', appointmentSchema);
