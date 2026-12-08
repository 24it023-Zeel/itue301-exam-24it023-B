const mongoose = require('mongoose');

const TIME_SLOTS = ['09:00', '09:30', '10:00', '10:30', '11:00', '11:30', '12:00', '12:30'];
const VISIT_TYPES = ['in-person', 'video'];

// expects "YYYY-MM-DD"; returns a Date at UTC midnight, or null if invalid
function parseDate(value) {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return null;
  const date = new Date(value);
  if (isNaN(date) || date.toISOString().slice(0, 10) !== value) return null; // rejects 2026-02-31
  return date;
}

module.exports = (req, res, next) => {
  const { doctorId, date, timeSlot, visitType = 'in-person' } = req.body || {};
  const fail = (message) => res.status(400).json({ success: false, message });

  if (typeof doctorId !== 'string' || !mongoose.isValidObjectId(doctorId)) return fail('Invalid doctorId');

  const parsed = parseDate(date);
  if (!parsed) return fail('Invalid date, use YYYY-MM-DD');

  const now = new Date();
  const today = Date.UTC(now.getFullYear(), now.getMonth(), now.getDate());
  if (parsed.getTime() < today) return fail('Date cannot be in the past');

  if (!TIME_SLOTS.includes(timeSlot)) return fail('Invalid time slot');
  if (!VISIT_TYPES.includes(visitType)) return fail('Invalid visit type');

  req.body.date = parsed;
  req.body.visitType = visitType;
  next();
};
