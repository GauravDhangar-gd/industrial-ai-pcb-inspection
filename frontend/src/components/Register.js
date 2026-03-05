import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import api from '../services/api';

function Register() {
  const [formData, setFormData] = useState({
    username: '',
    email: '',  // Note: Backend doesn't use email, but we'll keep it for now
    password: '',
    confirmPassword: '',
    role: 'operator'  // Default role
  });
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
    setError('');
  };

  const validateForm = () => {
    if (formData.password !== formData.confirmPassword) {
      setError('Passwords do not match');
      return false;
    }
    if (formData.password.length < 6) {
      setError('Password must be at least 6 characters long');
      return false;
    }
    if (formData.password.length > 50) {  // Add maximum length check
      setError('Password must be less than 50 characters');
      return false;
    }
    if (formData.username.length < 3) {
      setError('Username must be at least 3 characters long');
      return false;
    }
    if (formData.username.length > 20) {  // Add username length check
      setError('Username must be less than 20 characters');
      return false;
    }
    return true;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validateForm()) {
      return;
    }

    setLoading(true);
    setError('');

    try {
      // Send as JSON, not FormData
      const response = await api.post('/auth/register', {
        username: formData.username,
        password: formData.password,
        role: formData.role  // Backend requires role
      });

      setSuccess('Registration successful! Redirecting to login...');

      // Clear form
      setFormData({
        username: '',
        email: '',
        password: '',
        confirmPassword: '',
        role: 'operator'
      });

      // Redirect to login after 2 seconds
      setTimeout(() => {
        navigate('/login');
      }, 2000);

    } catch (err) {
      console.error("Registration error:", err);
      console.error("Error response:", err.response?.data);
      
      if (err.response?.status === 400) {
        setError(err.response.data.detail || 'Username already exists');
      } else if (err.response?.status === 422) {
        // Validation error
        const detail = err.response.data.detail;
        if (Array.isArray(detail)) {
          const messages = detail.map(d => 
            `${d.loc?.join('.')}: ${d.msg}`
          ).join(', ');
          setError(messages);
        } else if (typeof detail === 'string') {
          setError(detail);
        } else {
          setError('Please check your input. Role field might be required.');
        }
      } else {
        setError('Registration failed. Please try again.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-container">
      <div className="login-card" style={{ maxWidth: '450px' }}>
        <h2>🔧 Create Account</h2>
        <p style={{ marginBottom: '1.5rem', color: '#666' }}>
          Register for PCB Inspection System
        </p>

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Username</label>
            <input
              type="text"
              name="username"
              className="form-control"
              value={formData.username}
              onChange={handleChange}
              required
              minLength="3"
              maxLength="20"  // Add maxLength
              placeholder="Choose a username (min. 3 characters)"
              disabled={loading}
            />
          </div>

          <div className="form-group">
            <label>Password</label>
            <input
              type="password"
              name="password"
              className="form-control"
              value={formData.password}
              onChange={handleChange}
              required
              minLength="6"
              maxLength="50"  // Add maxLength

              placeholder="Create a password (min. 6 characters)"
              disabled={loading}
            />
          </div>

          <div className="form-group">
            <label>Confirm Password</label>
            <input
              type="password"
              name="confirmPassword"
              className="form-control"
              value={formData.confirmPassword}
              onChange={handleChange}
              required
              minLength="6"
              placeholder="Confirm your password"
              disabled={loading}
            />
          </div>

          <div className="form-group">
            <label>Role</label>
            <select
              name="role"
              className="form-control"
              value={formData.role}
              onChange={handleChange}
              required
              disabled={loading}
            >
              <option value="operator">Operator</option>
              <option value="admin">Admin</option>
              <option value="inspector">Inspector</option>
            </select>
          </div>

          <button
            type="submit"
            className="btn"
            disabled={loading}
            style={{
              opacity: loading ? 0.7 : 1,
              cursor: loading ? 'not-allowed' : 'pointer'
            }}
          >
            {loading ? 'Creating Account...' : 'Register'}
          </button>

          {error && (
            <p style={{
              color: '#f44336',
              marginTop: '1rem',
              padding: '0.5rem',
              backgroundColor: '#ffebee',
              borderRadius: '4px',
              textAlign: 'center',
              whiteSpace: 'pre-wrap'
            }}>
              {error}
            </p>
          )}

          {success && (
            <p style={{
              color: '#4caf50',
              marginTop: '1rem',
              padding: '0.5rem',
              backgroundColor: '#e8f5e8',
              borderRadius: '4px',
              textAlign: 'center'
            }}>
              {success}
            </p>
          )}

          <div style={{
            marginTop: '1.5rem',
            textAlign: 'center',
            borderTop: '1px solid #eee',
            paddingTop: '1rem'
          }}>
            <span style={{ color: '#666' }}>Already have an account? </span>
            <Link
              to="/login"
              style={{ 
                color: '#1976d2',
                textDecoration: 'none',
                fontWeight: '500'
              }}
            >
              Sign in here
            </Link>
          </div>
        </form>
      </div>
    </div>
  );
}

export default Register;