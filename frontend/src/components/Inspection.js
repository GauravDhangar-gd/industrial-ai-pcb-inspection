import React, { useState, useRef } from 'react';
import api from '../services/api';
import { toast } from '../utils/toast';

function Inspection() {
  const [files, setFiles] = useState([]);
  const [previews, setPreviews] = useState([]);
  const [results, setResults] = useState([]);
  const [uploading, setUploading] = useState(false);
  const [cameraActive, setCameraActive] = useState(false);
  const [selectedImage, setSelectedImage] = useState(null);
  const [showZoom, setShowZoom] = useState(false);
  
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const fileInputRef = useRef(null);

  const handleFileChange = (e) => {
    const selectedFiles = Array.from(e.target.files);
    setFiles(selectedFiles);
    
    const newPreviews = selectedFiles.map(file => ({
      file,
      url: URL.createObjectURL(file)
    }));
    setPreviews(newPreviews);
    setResults([]);
  };

  const handleUpload = async () => {
    if (files.length === 0) {
      toast.warning('Please select at least one image');
      return;
    }

    setUploading(true);
    const newResults = [];

    for (const file of files) {
      const formData = new FormData();
      formData.append('file', file);
      
      try {
        const res = await api.post('/inspection/upload', formData, {
          headers: { 'Content-Type': 'multipart/form-data' }
        });
        newResults.push({
          ...res.data,
          fileName: file.name
        });
        toast.success(`${file.name} analyzed successfully`);
      } catch (err) {
        toast.error(`Failed to analyze ${file.name}`);
        console.error(err);
      }
    }

    setResults(newResults);
    setUploading(false);
  };

  const startCamera = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: true });
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        setCameraActive(true);
      }
    } catch (err) {
      toast.error('Unable to access camera');
    }
  };

  const captureImage = () => {
    if (videoRef.current && canvasRef.current) {
      const context = canvasRef.current.getContext('2d');
      canvasRef.current.width = videoRef.current.videoWidth;
      canvasRef.current.height = videoRef.current.videoHeight;
      context.drawImage(videoRef.current, 0, 0);
      
      canvasRef.current.toBlob((blob) => {
        const file = new File([blob], `camera_capture_${Date.now()}.jpg`, { type: 'image/jpeg' });
        setFiles([file]);
        setPreviews([{ file, url: URL.createObjectURL(blob) }]);
        setResults([]);
        
        // Stop camera
        const stream = videoRef.current.srcObject;
        stream.getTracks().forEach(track => track.stop());
        setCameraActive(false);
      }, 'image/jpeg');
    }
  };

  const stopCamera = () => {
    if (videoRef.current && videoRef.current.srcObject) {
      const stream = videoRef.current.srcObject;
      stream.getTracks().forEach(track => track.stop());
      setCameraActive(false);
    }
  };

  const removeFile = (index) => {
    const newFiles = files.filter((_, i) => i !== index);
    const newPreviews = previews.filter((_, i) => i !== index);
    setFiles(newFiles);
    setPreviews(newPreviews);
  };

  const clearAll = () => {
    setFiles([]);
    setPreviews([]);
    setResults([]);
  };

  const downloadResult = (result) => {
    const link = document.createElement('a');
    link.href = `http://localhost:8000/uploads/${result.annotated_image}`;
    link.download = result.annotated_image;
    link.click();
  };

  const formatFileSize = (bytes) => {
    if (bytes < 1024) return bytes + ' B';
    if (bytes < 1048576) return (bytes / 1024).toFixed(1) + ' KB';
    return (bytes / 1048576).toFixed(1) + ' MB';
  };

  return (
    <div className="inspection-container">
      <h1 style={{ color: 'white', marginBottom: '2rem' }}>
        <i className="fas fa-microscope" style={{ marginRight: '1rem' }}></i>
        PCB Inspection
      </h1>

      {cameraActive ? (
        <div className="glass-card" style={{ marginBottom: '2rem' }}>
          <h3 style={{ marginBottom: '1rem' }}>
            <i className="fas fa-camera" style={{ marginRight: '0.5rem' }}></i>
            Camera Capture
          </h3>
          <video
            ref={videoRef}
            autoPlay
            playsInline
            style={{ width: '100%', maxHeight: '400px', borderRadius: 'var(--border-radius)' }}
          />
          <canvas ref={canvasRef} style={{ display: 'none' }} />
          <div style={{ display: 'flex', gap: '1rem', marginTop: '1rem' }}>
            <button onClick={captureImage} className="btn btn-primary">
              <i className="fas fa-camera"></i>
              Capture
            </button>
            <button onClick={stopCamera} className="btn btn-danger">
              <i className="fas fa-times"></i>
              Cancel
            </button>
          </div>
        </div>
      ) : (
        <div className="upload-section">
          <div 
            className="upload-area"
            onClick={() => fileInputRef.current?.click()}
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => {
              e.preventDefault();
              const droppedFiles = Array.from(e.dataTransfer.files).filter(
                file => file.type.startsWith('image/')
              );
              if (droppedFiles.length > 0) {
                setFiles(droppedFiles);
                const newPreviews = droppedFiles.map(file => ({
                  file,
                  url: URL.createObjectURL(file)
                }));
                setPreviews(newPreviews);
                setResults([]);
              }
            }}
          >
            <i className="fas fa-cloud-upload-alt"></i>
            <p>Drag & drop images here or click to browse</p>
            <small style={{ color: 'var(--gray)' }}>
              Supports: JPG, PNG, GIF (Max 10MB each)
            </small>
          </div>

          <input
            ref={fileInputRef}
            type="file"
            multiple
            accept="image/*"
            onChange={handleFileChange}
            style={{ display: 'none' }}
          />

          <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center' }}>
            <button onClick={startCamera} className="btn btn-outline">
              <i className="fas fa-camera"></i>
              Use Camera
            </button>
          </div>
        </div>
      )}

      {previews.length > 0 && (
        <div className="glass-card" style={{ marginBottom: '2rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
            <h3>
              <i className="fas fa-images" style={{ marginRight: '0.5rem' }}></i>
              Selected Images ({previews.length})
            </h3>
            <div style={{ display: 'flex', gap: '0.5rem' }}>
              <button onClick={clearAll} className="btn btn-danger" style={{ padding: '0.5rem 1rem' }}>
                <i className="fas fa-trash"></i>
                Clear All
              </button>
              <button 
                onClick={handleUpload} 
                className="btn btn-primary" 
                disabled={uploading}
                style={{ padding: '0.5rem 1rem' }}
              >
                {uploading ? (
                  <>
                    <i className="fas fa-spinner fa-spin"></i>
                    Analyzing...
                  </>
                ) : (
                  <>
                    <i className="fas fa-play"></i>
                    Analyze All
                  </>
                )}
              </button>
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(150px, 1fr))', gap: '1rem' }}>
            {previews.map((preview, index) => (
              <div key={index} style={{ position: 'relative' }}>
                <img 
                  src={preview.url} 
                  alt={`Preview ${index}`}
                  style={{ 
                    width: '100%', 
                    height: '150px', 
                    objectFit: 'cover',
                    borderRadius: '8px',
                    cursor: 'pointer'
                  }}
                  onClick={() => setSelectedImage(preview.url)}
                />
                <button
                  onClick={() => removeFile(index)}
                  style={{
                    position: 'absolute',
                    top: '5px',
                    right: '5px',
                    width: '25px',
                    height: '25px',
                    borderRadius: '50%',
                    background: 'rgba(239, 68, 68, 0.9)',
                    color: 'white',
                    border: 'none',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center'
                  }}
                >
                  <i className="fas fa-times"></i>
                </button>
                <div style={{
                  position: 'absolute',
                  bottom: '5px',
                  left: '5px',
                  right: '5px',
                  background: 'rgba(0, 0, 0, 0.7)',
                  color: 'white',
                  padding: '2px 5px',
                  borderRadius: '4px',
                  fontSize: '0.8rem',
                  textAlign: 'center'
                }}>
                  {preview.file.name.length > 15 
                    ? preview.file.name.substring(0, 12) + '...' 
                    : preview.file.name}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {results.length > 0 && (
        <div className="glass-card">
          <h3 style={{ marginBottom: '1rem' }}>
            <i className="fas fa-chart-bar" style={{ marginRight: '0.5rem' }}></i>
            Analysis Results
          </h3>
          
          <div style={{ display: 'grid', gap: '1.5rem' }}>
            {results.map((result, index) => (
              <div key={index} className="result-card">
                <div className="result-header">
                  <div className="result-icon">
                    <i className={`fas ${result.defect_class === 'good' ? 'fa-check-circle' : 'fa-exclamation-triangle'}`}></i>
                  </div>
                  <div>
                    <h4 style={{ margin: 0 }}>{result.fileName}</h4>
                    <p style={{ margin: '0.5rem 0 0', opacity: 0.9 }}>
                      Analysis completed at {new Date().toLocaleTimeString()}
                    </p>
                  </div>
                </div>

                <div className="result-details">
                  <div className="detail-item">
                    <div className="detail-label">Defect Type</div>
                    <div className="detail-value">{result.defect_class.replace('_', ' ').toUpperCase()}</div>
                  </div>
                  <div className="detail-item">
                    <div className="detail-label">Confidence</div>
                    <div className="detail-value">{(result.confidence * 100).toFixed(1)}%</div>
                  </div>
                  <div className="detail-item">
                    <div className="detail-label">Status</div>
                    <div className="detail-value">
                      <span className={`status-badge ${result.defect_class === 'good' ? 'good' : 'defect'}`}>
                        {result.defect_class === 'good' ? 'PASS' : 'FAIL'}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="image-preview-container">
                  <div className="preview-card">
                    <div className="preview-title">
                      <i className="fas fa-image"></i>
                      Original
                    </div>
                    <div className="image-wrapper">
                      <img 
                        src={previews.find(p => p.file.name === result.fileName)?.url} 
                        alt="Original"
                        className="image-preview"
                      />
                      <div className="image-overlay">
                        <button className="zoom-btn" onClick={() => setSelectedImage(previews.find(p => p.file.name === result.fileName)?.url)}>
                          <i className="fas fa-search-plus"></i>
                        </button>
                      </div>
                    </div>
                  </div>

                  <div className="preview-card">
                    <div className="preview-title">
                      <i className="fas fa-draw-polygon"></i>
                      Annotated
                    </div>
                    <div className="image-wrapper">
                      <img 
                        src={`http://localhost:8000/uploads/${result.annotated_image}`}
                        alt="Annotated"
                        className="image-preview"
                      />
                      <div className="image-overlay">
                        <button className="zoom-btn" onClick={() => window.open(`http://localhost:8000/uploads/${result.annotated_image}`, '_blank')}>
                          <i className="fas fa-external-link-alt"></i>
                        </button>
                      </div>
                    </div>
                  </div>
                </div>

                <div style={{ display: 'flex', gap: '1rem', justifyContent: 'flex-end' }}>
                  <button onClick={() => downloadResult(result)} className="btn btn-outline">
                    <i className="fas fa-download"></i>
                    Download
                  </button>
                  <button className="btn btn-primary">
                    <i className="fas fa-share-alt"></i>
                    Share
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {showZoom && selectedImage && (
        <div className="modal-overlay" onClick={() => setShowZoom(false)}>
          <div className="modal-content" style={{ maxWidth: '90vw', padding: 0 }} onClick={e => e.stopPropagation()}>
            <img src={selectedImage} alt="Zoom" style={{ width: '100%', height: 'auto', borderRadius: '8px' }} />
            <button 
              className="modal-close" 
              style={{ position: 'absolute', top: '1rem', right: '1rem', background: 'white', borderRadius: '50%' }}
              onClick={() => setShowZoom(false)}
            >
              <i className="fas fa-times"></i>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default Inspection;