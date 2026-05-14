import React, { useState, useRef } from 'react';
import api from '../services/api';
import { toast } from '../utils/toast';

function Inspection() {
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState(null);
  const [result, setResult] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [loadingMessage, setLoadingMessage] = useState('');
  const fileInputRef = useRef(null);

  const handleFileChange = (e) => {
    const selected = e.target.files[0];
    if (selected) {
      setFile(selected);
      setPreview(URL.createObjectURL(selected));
      setResult(null);
    }
  };

  const handleUpload = async () => {
    if (!file) {
      toast.warning('Please select an image first');
      return;
    }

    const formData = new FormData();
    formData.append('file', file);
    setUploading(true);
    setLoadingMessage('Uploading image...');

    try {
      setLoadingMessage('Checking if image is a PCB...');
      const res = await api.post('/inspection/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      
      console.log('Detection result:', res.data);
      
      if (res.data.defect_class === 'invalid_image') {
        toast.error('❌ This is not a PCB image! Please upload a valid PCB image only.');
        setResult(res.data);
        return;
      }
      
      if (res.data.defect_class === 'error') {
        toast.error('Model error. Please try again.');
        setResult(null);
        return;
      }
      
      setResult(res.data);
      
      if (res.data.defect_class === 'good') {
        toast.success('✅ PCB is GOOD! No defects detected.');
      } else {
        toast.info(`🔴 Defect detected: ${res.data.defect_class.replace('_', ' ')} with ${(res.data.confidence * 100).toFixed(1)}% confidence`);
      }
      
    } catch (err) {
      console.error('Upload error:', err);
      toast.error('Failed to analyze image. Check backend connection.');
    } finally {
      setUploading(false);
      setLoadingMessage('');
    }
  };

  const clearAll = () => {
    setFile(null);
    setPreview(null);
    setResult(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  return (
    <div>
      <h2 style={{ color: '#0a1929', marginBottom: '2rem' }}>
        <i className="fas fa-microscope"></i> PCB Inspection
      </h2>

      <div className="upload-area" onClick={() => fileInputRef.current?.click()}>
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          onChange={handleFileChange}
          style={{ display: 'none' }}
        />
        <span style={{ fontSize: '3rem' }}>📤</span>
        <p>Click to upload PCB image</p>
        <small style={{ color: '#666' }}>Supports: JPG, PNG (Max 10MB)</small>
      </div>

      {file && (
        <div style={{ marginTop: '1rem' }}>
          <p><strong>Selected:</strong> {file.name}</p>
          <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
            <button onClick={handleUpload} className="btn" disabled={uploading}>
              {uploading ? 'Analyzing...' : 'Analyze PCB'}
            </button>
            <button onClick={clearAll} className="btn btn-secondary" disabled={uploading}>
              Clear
            </button>
          </div>
          {loadingMessage && (
            <p style={{ marginTop: '0.5rem', color: '#007bff' }}>
              <i className="fas fa-spinner fa-spin"></i> {loadingMessage}
            </p>
          )}
        </div>
      )}

      {preview && (
        <div style={{ marginTop: '2rem' }}>
          <h3>Uploaded Image</h3>
          <img src={preview} alt="preview" className="image-preview" />
        </div>
      )}

      {result && result.defect_class === 'invalid_image' && (
        <div className="result-card" style={{ borderLeftColor: '#ef4444' }}>
          <h3 style={{ color: '#ef4444' }}>❌ Invalid Image</h3>
          <p>This does not appear to be a valid PCB image.</p>
          <p>Please upload a clear image of a Printed Circuit Board (green/blue board with electronic components).</p>
          {result.annotated_image && (
            <img
              src={`http://localhost:8000/uploads/${result.annotated_image}`}
              alt="rejected"
              className="image-preview"
            />
          )}
        </div>
      )}

      {result && result.defect_class !== 'invalid_image' && result.defect_class !== 'error' && (
        <div className="result-card">
          <h3>Detection Result</h3>
          <p><strong>Defect Type:</strong> <span style={{ 
            color: result.defect_class === 'good' ? '#10b981' : '#ef4444',
            fontWeight: 'bold',
            textTransform: 'uppercase'
          }}>
            {result.defect_class === 'good' ? '✅ GOOD PCB - No Defects' : result.defect_class.replace('_', ' ').toUpperCase()}
          </span></p>
          <p><strong>Confidence:</strong> {(result.confidence * 100).toFixed(2)}%</p>
          
          <div style={{ 
            background: '#f0f0f0', 
            borderRadius: '8px', 
            padding: '1rem', 
            marginTop: '1rem',
            textAlign: 'center'
          }}>
            <p style={{ marginBottom: '0.5rem', fontWeight: 'bold' }}>Annotated Image:</p>
            {result.annotated_image ? (
              <img
                src={`http://localhost:8000/uploads/${result.annotated_image}`}
                alt="annotated"
                className="image-preview"
                onError={(e) => {
                  console.error('Failed to load annotated image:', result.annotated_image);
                  e.target.src = preview;
                  e.target.alt = 'Annotated image not available, showing original';
                }}
              />
            ) : (
              <p>Annotated image not available</p>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export default Inspection;