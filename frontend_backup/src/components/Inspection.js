import React, { useState } from 'react';
import api from '../services/api';
import Navbar from './Navbar';

function Inspection() {
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState(null);
  const [result, setResult] = useState(null);

  const handleFileChange = (e) => {
    const selected = e.target.files[0];
    setFile(selected);
    setPreview(URL.createObjectURL(selected));
    setResult(null);
  };

  const handleUpload = async () => {
    if (!file) return;
    const formData = new FormData();
    formData.append('file', file);
    try {
      const res = await api.post('/inspection/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      setResult(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div>
      <Navbar />
      <div style={{ padding: 20 }}>
        <h2>PCB Inspection</h2>
        <input type="file" accept="image/*" onChange={handleFileChange} />
        <button onClick={handleUpload} disabled={!file}>Upload & Detect</button>
        
        {preview && (
          <div style={{ marginTop: 20 }}>
            <h3>Uploaded Image</h3>
            <img src={preview} alt="preview" style={{ maxWidth: 400 }} />
          </div>
        )}
        
        {result && (
          <div style={{ marginTop: 20 }}>
            <h3>Detection Result</h3>
            <p><strong>Defect:</strong> {result.defect_class}</p>
            <p><strong>Confidence:</strong> {(result.confidence * 100).toFixed(2)}%</p>
            <p><strong>Annotated Image:</strong></p>
            <img src={`http://localhost:8000/uploads/${result.annotated_image}`} alt="annotated" style={{ maxWidth: 400, border: '1px solid red' }} />
          </div>
        )}
      </div>
    </div>
  );
}

export default Inspection;