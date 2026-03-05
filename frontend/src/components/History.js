import React, { useEffect, useState } from 'react';
import api from '../services/api';
import { toast } from '../utils/toast';

function History() {
  const [inspections, setInspections] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [filter, setFilter] = useState('all');
  const [dateRange, setDateRange] = useState('all');

  useEffect(() => {
    fetchHistory();
  }, [page, filter, dateRange]);

  const fetchHistory = async () => {
    try {
      const res = await api.get(`/inspection/history?skip=${(page-1)*20}&limit=20`);
      setInspections(res.data);
      setTotal(res.data.length); // You'd need a total count endpoint
    } catch (err) {
      toast.error('Failed to load history');
    } finally {
      setLoading(false);
    }
  };

  const filteredInspections = inspections.filter(inspection => {
    if (filter === 'all') return true;
    if (filter === 'good') return inspection.defect_class === 'good';
    if (filter === 'defects') return inspection.defect_class !== 'good';
    return true;
  });

  return (
    <div className="history-container">
      <div className="history-header">
        <h1>
          <i className="fas fa-history"></i>
          Inspection History
        </h1>
        <div className="history-filters">
          <select value={filter} onChange={(e) => setFilter(e.target.value)}>
            <option value="all">All Inspections</option>
            <option value="good">Pass Only</option>
            <option value="defects">Defects Only</option>
          </select>
          <select value={dateRange} onChange={(e) => setDateRange(e.target.value)}>
            <option value="all">All Time</option>
            <option value="today">Today</option>
            <option value="week">This Week</option>
            <option value="month">This Month</option>
          </select>
        </div>
      </div>

      {loading ? (
        <div className="loading-container">
          <div className="spinner"></div>
          <p>Loading history...</p>
        </div>
      ) : (
        <>
          <div className="history-grid">
            {filteredInspections.map(inspection => (
              <div key={inspection.id} className="history-card">
                <div className="history-card-header">
                  <span className={`status-badge ${inspection.defect_class === 'good' ? 'good' : 'defect'}`}>
                    {inspection.defect_class === 'good' ? 'PASS' : 'FAIL'}
                  </span>
                  <span className="history-id">#{inspection.id}</span>
                </div>
                <div className="history-card-body">
                  <img 
                    src={`http://localhost:8000/uploads/${inspection.annotated_image}`}
                    alt="Inspection"
                  />
                  <div className="history-details">
                    <p><i className="fas fa-calendar"></i> {new Date(inspection.timestamp).toLocaleDateString()}</p>
                    <p><i className="fas fa-clock"></i> {new Date(inspection.timestamp).toLocaleTimeString()}</p>
                    <p><i className="fas fa-tag"></i> {inspection.defect_class.replace('_', ' ')}</p>
                    <p><i className="fas fa-percent"></i> {(inspection.confidence * 100).toFixed(1)}%</p>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {filteredInspections.length === 0 && (
            <div className="empty-state">
              <i className="fas fa-history"></i>
              <h3>No inspections found</h3>
              <p>Upload some images to see history</p>
            </div>
          )}

          <div className="pagination">
            <button 
              onClick={() => setPage(p => Math.max(1, p-1))}
              disabled={page === 1}
            >
              <i className="fas fa-chevron-left"></i> Previous
            </button>
            <span>Page {page}</span>
            <button 
              onClick={() => setPage(p => p+1)}
              disabled={filteredInspections.length < 20}
            >
              Next <i className="fas fa-chevron-right"></i>
            </button>
          </div>
        </>
      )}
    </div>
  );
}

export default History;