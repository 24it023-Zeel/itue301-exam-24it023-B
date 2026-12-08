const appointmentEvents = require('../events/appointmentEvents');

const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

appointmentEvents.on('appointment-booked', async ({ appointmentNo, doctorName, date, timeSlot }) => {
  try {
    console.log(`[REMINDER] start ${new Date().toISOString()} ${appointmentNo}`);
    await delay(2000); // simulated SMS gateway
    console.log(
      `[REMINDER] done ${new Date().toISOString()} ${appointmentNo}: ${doctorName}, ${date} ${timeSlot}`
    );
  } catch (err) {
    console.error('[REMINDER] failed:', err.message);
  }
});
