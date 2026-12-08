import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function NavBar() {
  const { user, token, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <nav>
      <Link to="/">Login</Link>
      <Link to="/book">Book Appointment</Link>
      <Link to="/my-appointments">My Appointments</Link>
      <Link to="/doctor">Doctor Panel</Link>
      {token && <button onClick={handleLogout}>Logout ({user.name})</button>}
    </nav>
  );
}
