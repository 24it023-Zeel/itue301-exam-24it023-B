import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { api } from '../api';

const TIME_SLOTS = ['09:00', '09:30', '10:00', '10:30', '11:00', '11:30', '12:00', '12:30'];

export default function BookAppointmentPage() {
  const { token, logout } = useAuth();
  const navigate = useNavigate();
  const [message, setMessage] = useState('');
  const [doctors, setDoctors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [doctorId, setDoctorId] = useState('');
  const [date, setDate] = useState('');
  const [timeSlot, setTimeSlot] = useState(TIME_SLOTS[0]);
  const [visitType, setVisitType] = useState('in-person');
  const [error, setError] = useState('');

  useEffect(() => {
    api('/doctors')
      .then((data) => setDoctors(data.data))
      .catch(() => setError('Unable to load doctors.'))
      .finally(() => setLoading(false));
  }, []);

  // derived during render, NOT stored in state
  const doctor = doctors.find((d) => d._id === doctorId);
  const fee = doctor
    ? Math.round(doctor.consultationFee * (visitType === 'video' ? 0.8 : 1))
    : 0;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setMessage('');
    try {
      const data = await api('/appointments', {
        method: 'POST',
        token,
        body: { doctorId, date, timeSlot, visitType },
      });
      setMessage(`Booked! Appointment No: ${data.data.appointmentNo}`);
    } catch (err) {
      if (err.status === 401) {
        logout();
        navigate('/');
      } else {
        setError(err.message); // e.g. slot already taken
      }
    }
  };

  if (loading) return <p>Loading doctors…</p>;

  return (
    <>
      <h2>Book Appointment</h2>
      <form onSubmit={handleSubmit}>
        <select value={doctorId} onChange={(e) => setDoctorId(e.target.value)} required>
          <option value="">Select doctor</option>
          {doctors.map((d) => (
            <option key={d._id} value={d._id} disabled={!d.isAvailable}>
              {d.name} - {d.specialization} (₹{d.consultationFee}){!d.isAvailable && ' - unavailable'}
            </option>
          ))}
        </select>
        <input type="date" value={date} onChange={(e) => setDate(e.target.value)} required />
        <select value={timeSlot} onChange={(e) => setTimeSlot(e.target.value)}>
          {TIME_SLOTS.map((slot) => <option key={slot}>{slot}</option>)}
        </select>
        <select value={visitType} onChange={(e) => setVisitType(e.target.value)}>
          <option value="in-person">in-person</option>
          <option value="video">video</option>
        </select>
        <strong>Payable fee: ₹{fee}</strong>
        <button>Book</button>
      </form>
      {message && <p className="success">{message}</p>}
      {error && <p className="error">{error}</p>}
    </>
  );
}
