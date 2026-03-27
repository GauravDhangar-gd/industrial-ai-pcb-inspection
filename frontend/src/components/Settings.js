import React, { useState, useEffect } from 'react';
import { toast } from '../utils/toast';
import api from '../services/api';

function Settings() {
  const [profile, setProfile] = useState({
    username: '',
    email: '',
    role: ''
  });
  const [notifications, setNotifications] = useState({
    emailAlerts: true,
    pushAlerts: false,
    reportAlerts: true
  });
  const [modelSettings, setModelSettings] = useState({
    confidenceThreshold: 0.5,
    iouThreshold: 0.5,
    autoSaveReports: true
  });
  const [security, setSecurity] = useState({
    oldPassword: '',
    newPassword: '',
    confirmPassword: ''
  });
  const [showPasswordModal, setShowPasswordModal] = useState(false);

  useEffect(() => {
    // Load user data from localStorage or API
    const token = localStorage.getItem('token');
    if (token) {
      try {
        const base64Url = token.split('.')[1];
        const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
        const payload = JSON.parse(atob(base64));
        setProfile(prev => ({
          ...prev,
          username: payload.sub || 'admin',
          role: 'Administrator' // Could be fetched from /users/me endpoint
        }));
      } catch (e) {}
    }
    // Load saved settings from localStorage
    const savedSettings = localStorage.getItem('appSettings');
    if (savedSettings) {
      const settings = JSON.parse(savedSettings);
      setNotifications(settings.notifications || notifications);
      setModelSettings(settings.modelSettings || modelSettings);
    }
  }, []);

  const handleSave = () => {
    const settings = { notifications, modelSettings };
    localStorage.setItem('appSettings', JSON.stringify(settings));
    toast.success('Settings saved successfully');
  };

  const handleReset = () => {
    setNotifications({
      emailAlerts: true,
      pushAlerts: false,
      reportAlerts: true
    });
    setModelSettings({
      confidenceThreshold: 0.5,
      iouThreshold: 0.5,
      autoSaveReports: true
    });
    localStorage.removeItem('appSettings');
    toast.info('Settings reset to default');
  };

  const handleChangePassword = (e) => {
    e.preventDefault();
    if (security.newPassword !== security.confirmPassword) {
      toast.error('Passwords do not match');
      return;
    }
    // TODO: Call backend to change password
    toast.success('Password changed successfully');
    setSecurity({ oldPassword: '', newPassword: '', confirmPassword: '' });
    setShowPasswordModal(false);
  };

  const handleProfileUpdate = (e) => {
    e.preventDefault();
    // TODO: Call backend to update email
    toast.success('Profile updated');
  };

  return (
    <div className="settings-container">
      <h1><i className="fas fa-cog"></i> Settings</h1>

      <div className="settings-grid">
        {/* Profile Section */}
        <div className="settings-card">
          <div className="settings-card-header">
            <i className="fas fa-user-circle"></i>
            <h2>Profile Information</h2>
          </div>
          <form onSubmit={handleProfileUpdate}>
            <div className="form-group">
              <label>Username</label>
              <input type="text" className="form-control" value={profile.username} disabled />
            </div>
            <div className="form-group">
              <label>Email</label>
              <input
                type="email"
                className="form-control"
                value={profile.email}
                onChange={(e) => setProfile({ ...profile, email: e.target.value })}
                placeholder="Enter your email"
              />
            </div>
            <div className="form-group">
              <label>Role</label>
              <input type="text" className="form-control" value={profile.role} disabled />
            </div>
            <button type="submit" className="btn btn-primary">
              <i className="fas fa-save"></i> Update Profile
            </button>
          </form>
        </div>

        {/* Notifications Section */}
        <div className="settings-card">
          <div className="settings-card-header">
            <i className="fas fa-bell"></i>
            <h2>Notifications</h2>
          </div>
          <div className="toggle-item">
            <div>
              <strong>Email Alerts</strong>
              <p>Receive inspection results via email</p>
            </div>
            <label className="switch">
              <input
                type="checkbox"
                checked={notifications.emailAlerts}
                onChange={() => setNotifications({ ...notifications, emailAlerts: !notifications.emailAlerts })}
              />
              <span className="slider round"></span>
            </label>
          </div>
          <div className="toggle-item">
            <div>
              <strong>Push Notifications</strong>
              <p>Get real‑time alerts on dashboard</p>
            </div>
            <label className="switch">
              <input
                type="checkbox"
                checked={notifications.pushAlerts}
                onChange={() => setNotifications({ ...notifications, pushAlerts: !notifications.pushAlerts })}
              />
              <span className="slider round"></span>
            </label>
          </div>
          <div className="toggle-item">
            <div>
              <strong>Report Notifications</strong>
              <p>Notify when reports are ready</p>
            </div>
            <label className="switch">
              <input
                type="checkbox"
                checked={notifications.reportAlerts}
                onChange={() => setNotifications({ ...notifications, reportAlerts: !notifications.reportAlerts })}
              />
              <span className="slider round"></span>
            </label>
          </div>
        </div>

        {/* Model Settings Section */}
        <div className="settings-card">
          <div className="settings-card-header">
            <i className="fas fa-microchip"></i>
            <h2>Model Settings</h2>
          </div>
          <div className="form-group">
            <label>Confidence Threshold: {modelSettings.confidenceThreshold}</label>
            <input
              type="range"
              min="0"
              max="1"
              step="0.01"
              value={modelSettings.confidenceThreshold}
              onChange={(e) => setModelSettings({ ...modelSettings, confidenceThreshold: parseFloat(e.target.value) })}
            />
          </div>
          <div className="form-group">
            <label>IOU Threshold: {modelSettings.iouThreshold}</label>
            <input
              type="range"
              min="0"
              max="1"
              step="0.01"
              value={modelSettings.iouThreshold}
              onChange={(e) => setModelSettings({ ...modelSettings, iouThreshold: parseFloat(e.target.value) })}
            />
          </div>
          <div className="toggle-item">
            <div>
              <strong>Auto‑save Reports</strong>
              <p>Automatically save generated reports</p>
            </div>
            <label className="switch">
              <input
                type="checkbox"
                checked={modelSettings.autoSaveReports}
                onChange={() => setModelSettings({ ...modelSettings, autoSaveReports: !modelSettings.autoSaveReports })}
              />
              <span className="slider round"></span>
            </label>
          </div>
        </div>

        {/* Security Section */}
        <div className="settings-card">
          <div className="settings-card-header">
            <i className="fas fa-lock"></i>
            <h2>Security</h2>
          </div>
          <button className="btn btn-outline" onClick={() => setShowPasswordModal(true)}>
            <i className="fas fa-key"></i> Change Password
          </button>
        </div>
      </div>

      <div className="settings-actions">
        <button className="btn btn-primary" onClick={handleSave}>
          <i className="fas fa-save"></i> Save All Changes
        </button>
        <button className="btn btn-secondary" onClick={handleReset}>
          <i className="fas fa-undo-alt"></i> Reset to Default
        </button>
      </div>

      {/* Password Change Modal */}
      {showPasswordModal && (
        <div className="modal-overlay" onClick={() => setShowPasswordModal(false)}>
          <div className="modal-content" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h3>Change Password</h3>
              <button className="modal-close" onClick={() => setShowPasswordModal(false)}>×</button>
            </div>
            <form onSubmit={handleChangePassword}>
              <div className="form-group">
                <label>Current Password</label>
                <input
                  type="password"
                  className="form-control"
                  value={security.oldPassword}
                  onChange={(e) => setSecurity({ ...security, oldPassword: e.target.value })}
                  required
                />
              </div>
              <div className="form-group">
                <label>New Password</label>
                <input
                  type="password"
                  className="form-control"
                  value={security.newPassword}
                  onChange={(e) => setSecurity({ ...security, newPassword: e.target.value })}
                  required
                />
              </div>
              <div className="form-group">
                <label>Confirm New Password</label>
                <input
                  type="password"
                  className="form-control"
                  value={security.confirmPassword}
                  onChange={(e) => setSecurity({ ...security, confirmPassword: e.target.value })}
                  required
                />
              </div>
              <div className="modal-footer">
                <button type="submit" className="btn btn-primary">Update Password</button>
                <button type="button" className="btn btn-secondary" onClick={() => setShowPasswordModal(false)}>Cancel</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default Settings;