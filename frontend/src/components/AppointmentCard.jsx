const STATUS_COLORS = {
  booked: 'blue',
  'checked-in': 'teal',
  'in-consultation': 'orange',
  completed: 'green',
  cancelled: 'grey',
};

// "2026-12-20T00:00:00.000Z" -> "20/12/2026"
const formatDate = (date) => date.slice(0, 10).split('-').reverse().join('/');

export default function AppointmentCard({
  appointmentNo, doctorName, date, timeSlot, visitType, status, fee, onCancel,
}) {
  return (
    <div className="card">
      <h3>
        {appointmentNo}
        {visitType === 'video' && <span className="tag">VIDEO</span>}
      </h3>
      <p>Doctor: {doctorName}</p>
      <p>Date: {formatDate(date)} at {timeSlot}</p>
      <p>Visit type: {visitType}</p>
      <p>Fee: ₹{fee}</p>
      <span className="pill" style={{ background: STATUS_COLORS[status] }}>{status}</span>{' '}
      {status === 'booked' && <button onClick={() => onCancel(appointmentNo)}>Cancel</button>}
    </div>
  );
}
