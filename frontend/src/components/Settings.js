import React, { useState } from 'react';
import api from '../services/api';
import { toast } from '../utils/toast';

function Settings() {
  const [activeTab, setActiveTab] = useState('profile');
  const [loading, setLoading] = useState(false);
  const [settings, setSettings] = useState({
    confidenceThreshold: 0.5,
    autoSave: true,
    notifications: true,
    theme: 'light',
    language: 'en'
  });

  const handleSave = async () => {
    setLoading(true);
    try {
      await api.post('/settings/update', settings);
      toast.success('Settings saved successfully');
    } catch (err) {
      toast.error('Failed to save settings');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="settings-container">
      <h1>
        <i className="fas fa-cog"></i>
        Settings
      </h1>

      <div className="settings-tabs">
        <button 
          className={activeTab === 'profile' ? 'active' : ''}
          onClick={() => setActiveTab('profile')}
        >
          <i className="fas fa-user"></i> Profile
        </button>
        <button 
          className={activeTab === 'notifications' ? 'active' : ''}
          onClick={() => setActiveTab('notifications')}
        >
          <i className="fas fa-bell"></i> Notifications
        </button>
        <button 
          className={activeTab === 'model' ? 'active' : ''}
          onClick={() => setActiveTab('model')}
        >
          <i className="fas fa-brain"></i> Model Settings
        </button>
        <button 
          className={activeTab === 'security' ? 'active' : ''}
          onClick={() => setActiveTab('security')}
        >
          <i className="fas fa-shield-alt"></i> Security
        </button>
      </div>

      <div className="settings-content">
        {activeTab === 'profile' && (
          <div className="settings-section">
            <h3>Profile Information</h3>
            <div className="form-group">
              <label>Username</label>
              <input type="text" value="admin" disabled />
            </div>
            <div className="form-group">
              <label>Email</label>
              <input type="email" placeholder="Enter your email" />
            </div>
            <div className="form-group">
              <label>Role</label>
              <input type="text" value="Administrator" disabled />
            </div>
          </div>
        )}

        {activeTab === 'model' && (
          <div className="settings-section">
            <h3>AI Model Configuration</h3>
            <div className="form-group">
              <label>Confidence Threshold</label>
              <input 
                type="range" 
                min="0" 
                max="1" 
                step="0.05"
                value={settings.confidenceThreshold}
                onChange={(e) => setSettings({...settings, confidenceThreshold: parseFloat(e.target.value)})}
              />
              <span>{(settings.confidenceThreshold * 100).toFixed(0)}%</span>
            </div>
            <div className="form-group">
              <label>Model Version</label>
              <select>
                <option>YOLOv8n (Fastest)</option>
                <option>YOLOv8s (Balanced)</option>
                <option>YOLOv8m (Accurate)</option>
              </select>
            </div>
          </div>
        )}
      </div>

      <div className="settings-actions">
        <button onClick={handleSave} className="btn btn-primary" disabled={loading}>
          {loading ? 'Saving...' : 'Save Changes'}
        </button>
        <button className="btn btn-outline">Reset to Default</button>
      </div>
    </div>
  );
}

export default Settings;