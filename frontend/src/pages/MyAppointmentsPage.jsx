import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import AppointmentCard from '../components/AppointmentCard';
import { useAuth } from '../context/AuthContext';
import { api } from '../api';

const STATUSES = ['All', 'booked', 'checked-in', 'in-consultation', 'completed', 'cancelled'];
const TYPES = ['All', 'in-person', 'video'];

export default function MyAppointmentsPage() {
  const { token, logout } = useAuth();
  const navigate = useNavigate();
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [status, setStatus] = useState('All');
  const [type, setType] = useState('All');

  // returns true if the token was rejected
  const handle401 = (err) => {
    if (err.status !== 401) return false;
    logout();
    navigate('/');
    return true;
  };

  useEffect(() => {
    const load = async () => {
      try {
        const data = await api('/appointments/my', { token });
        setAppointments(data.data);
      } catch (err) {
        if (!handle401(err)) setError('Unable to load your appointments. Please try again.');
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [token]);

  const handleCancel = async (appointmentNo) => {
    const target = appointments.find((a) => a.appointmentNo === appointmentNo);
    try {
      const data = await api(`/appointments/${target._id}/cancel`, { method: 'PATCH', token });
      // replace only the cancelled one, no re-fetch
      setAppointments((list) => list.map((a) => (a._id === data.data._id ? data.data : a)));
    } catch (err) {
      if (!handle401(err)) alert(err.message);
    }
  };

  // both filters work on the already fetched array
  const visible = appointments.filter(
    (a) => (status === 'All' || a.status === status) && (type === 'All' || a.visitType === type)
  );

  if (loading) return <p>Loading appointments…</p>;
  if (error) return <p className="error">{error}</p>;

  return (
    <>
      <h2>My Appointments</h2>
      <div className="filters">
        <label>Status{' '}
          <select value={status} onChange={(e) => setStatus(e.target.value)}>
            {STATUSES.map((s) => <option key={s}>{s}</option>)}
          </select>
        </label>
        <label>Visit type{' '}
          <select value={type} onChange={(e) => setType(e.target.value)}>
            {TYPES.map((t) => <option key={t}>{t}</option>)}
          </select>
        </label>
      </div>
      {visible.length === 0 && <p>No appointments found.</p>}
      {visible.map((a) => (
        <AppointmentCard
          key={a._id}
          appointmentNo={a.appointmentNo}
          doctorName={a.doctorId?.name}
          date={a.date}
          timeSlot={a.timeSlot}
          visitType={a.visitType}
          status={a.status}
          fee={a.fee}
          onCancel={handleCancel}
        />
      ))}
    </>
  );
}
