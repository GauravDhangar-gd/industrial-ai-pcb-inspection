import React, { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { logout } from '../services/auth';

function Sidebar() {
  const navigate = useNavigate();
  const [isOpen, setIsOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <>
      <button 
        className="sidebar-toggle"
        onClick={() => setIsOpen(!isOpen)}
        style={{
          position: 'fixed',
          top: '1rem',
          left: '1rem',
          zIndex: 1001,
          background: 'white',
          border: 'none',
          borderRadius: '8px',
          padding: '0.5rem',
          cursor: 'pointer',
          display: 'none'
        }}
      >
        <i className="fas fa-bars"></i>
      </button>

      <div className={`sidebar ${isOpen ? 'open' : ''}`}>
        <h2>
          <i className="fas fa-microchip"></i>
          PCB Inspector
        </h2>
        <nav>
          <NavLink to="/dashboard" className={({ isActive }) => isActive ? 'active' : ''}>
            <i className="fas fa-chart-line"></i>
            Dashboard
          </NavLink>
          <NavLink to="/inspection" className={({ isActive }) => isActive ? 'active' : ''}>
            <i className="fas fa-search"></i>
            Inspection
          </NavLink>
          <NavLink to="/history" className={({ isActive }) => isActive ? 'active' : ''}>
            <i className="fas fa-history"></i>
            History
          </NavLink>
          <NavLink to="/reports" className={({ isActive }) => isActive ? 'active' : ''}>
            <i className="fas fa-file-alt"></i>
            Reports
          </NavLink>
          <NavLink to="/settings" className={({ isActive }) => isActive ? 'active' : ''}>
            <i className="fas fa-cog"></i>
            Settings
          </NavLink>
        </nav>
        <div className="sidebar-footer">
          <button onClick={handleLogout} className="logout-btn">
            <i className="fas fa-sign-out-alt"></i>
            Logout
          </button>
        </div>
      </div>
    </>
  );
}

export default Sidebar;