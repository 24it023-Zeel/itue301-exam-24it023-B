import { useState } from 'react';
import AppointmentCard from '../components/AppointmentCard';

export default function MyAppointmentsPage() {
  const [appointments] = useState([]); // filled from the API in Task 2

  return (
    <>
      <h2>My Appointments</h2>
      {appointments.length === 0 && <p>No appointments to show.</p>}
      {appointments.map((a) => (
        <AppointmentCard key={a._id} {...a} doctorName={a.doctorId?.name} onCancel={() => {}} />
      ))}
    </>
  );
}
