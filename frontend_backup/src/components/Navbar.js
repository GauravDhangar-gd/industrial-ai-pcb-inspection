import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { logout } from '../services/auth';

function Navbar() {
  const navigate = useNavigate();
  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <nav style={styles.nav}>
      <Link to="/dashboard" style={styles.link}>Dashboard</Link>
      <Link to="/inspection" style={styles.link}>Inspection</Link>
      <button onClick={handleLogout} style={styles.logout}>Logout</button>
    </nav>
  );
}

const styles = {
  nav: { display: 'flex', gap: 20, padding: 10, backgroundColor: '#333', color: 'white' },
  link: { color: 'white', textDecoration: 'none' },
  logout: { marginLeft: 'auto', background: 'red', color: 'white', border: 'none', cursor: 'pointer' }
};

export default Navbar;