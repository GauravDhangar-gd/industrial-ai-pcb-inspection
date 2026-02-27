import React, { useEffect, useState } from 'react';
import { Pie, Bar, Line } from 'react-chartjs-2';
import { Chart as ChartJS, ArcElement, Tooltip, Legend, CategoryScale, LinearScale, BarElement, PointElement, LineElement, Filler } from 'chart.js';
import api from '../services/api';
import { toast } from '../utils/toast';

ChartJS.register(ArcElement, Tooltip, Legend, CategoryScale, LinearScale, BarElement, PointElement, LineElement, Filler);

function Dashboard() {
  const [stats, setStats] = useState(null);
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [timeRange, setTimeRange] = useState('week');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedInspection, setSelectedInspection] = useState(null);
  const [showModal, setShowModal] = useState(false);

  useEffect(() => {
    fetchStats();
    fetchHistory();
  }, [timeRange]);

  const fetchStats = async () => {
    try {
      const res = await api.get('/dashboard/stats');
      setStats(res.data);
    } catch (err) {
      toast.error('Failed to load statistics');
    }
  };

  const fetchHistory = async () => {
    try {
      const res = await api.get('/inspection/history');
      setHistory(res.data);
    } catch (err) {
      console.error('Failed to load history:', err);
      toast.error('Failed to load history');
    } finally {
      setLoading(false);
    }
  };

  const downloadReport = async () => {
    try {
      const response = await api.get('/report/download', { responseType: 'blob' });
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `inspection_report_${new Date().toISOString().split('T')[0]}.pdf`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      toast.success('Report downloaded successfully');
    } catch (err) {
      toast.error('Failed to download report');
    }
  };

  const exportCSV = async () => {
    try {
      const response = await api.get('/report/export/csv', { responseType: 'blob' });
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `inspection_data_${new Date().toISOString().split('T')[0]}.csv`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      toast.success('CSV exported successfully');
    } catch (err) {
      toast.error('Failed to export CSV');
    }
  };

  const viewInspectionDetails = (inspection) => {
    setSelectedInspection(inspection);
    setShowModal(true);
  };

  if (loading) {
    return (
      <div className="loading-container">
        <div className="spinner"></div>
        <p className="loading-text">Loading dashboard...</p>
      </div>
    );
  }

  if (!stats) return null;

  const pieData = {
    labels: Object.keys(stats.defect_counts).map(label => 
      label.replace('_', ' ').toUpperCase()
    ),
    datasets: [{
      data: Object.values(stats.defect_counts),
      backgroundColor: [
        'rgba(239, 68, 68, 0.8)',
        'rgba(245, 158, 11, 0.8)',
        'rgba(59, 130, 246, 0.8)',
        'rgba(16, 185, 129, 0.8)',
        'rgba(139, 92, 246, 0.8)',
        'rgba(236, 72, 153, 0.8)'
      ],
      borderColor: 'white',
      borderWidth: 2,
    }]
  };

  const barData = {
    labels: Object.keys(stats.defect_counts).map(label => 
      label.replace('_', ' ').toUpperCase()
    ),
    datasets: [{
      label: 'Number of Defects',
      data: Object.values(stats.defect_counts),
      backgroundColor: 'rgba(59, 130, 246, 0.8)',
      borderRadius: 8,
      barPercentage: 0.6,
    }]
  };

  const trendData = {
    labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
    datasets: [
      {
        label: 'Inspections',
        data: [65, 78, 82, 95, 88, 70, 92],
        borderColor: 'rgb(59, 130, 246)',
        backgroundColor: 'rgba(59, 130, 246, 0.1)',
        fill: true,
        tension: 0.4,
      },
      {
        label: 'Defects',
        data: [12, 15, 18, 22, 16, 10, 14],
        borderColor: 'rgb(239, 68, 68)',
        backgroundColor: 'rgba(239, 68, 68, 0.1)',
        fill: true,
        tension: 0.4,
      }
    ]
  };

  const filteredHistory = history.filter(item => 
    item.defect_class.toLowerCase().includes(searchTerm.toLowerCase()) ||
    item.id.toString().includes(searchTerm)
  );

  return (
    <div className="dashboard-container">
      <div className="dashboard-header">
        <h1>
          <i className="fas fa-chart-line" style={{ marginRight: '1rem' }}></i>
          Dashboard
        </h1>
        <div className="date-picker">
          <button 
            className={`btn ${timeRange === 'week' ? 'btn-primary' : 'btn-outline'}`}
            onClick={() => setTimeRange('week')}
          >
            Week
          </button>
          <button 
            className={`btn ${timeRange === 'month' ? 'btn-primary' : 'btn-outline'}`}
            onClick={() => setTimeRange('month')}
          >
            Month
          </button>
          <button 
            className={`btn ${timeRange === 'year' ? 'btn-primary' : 'btn-outline'}`}
            onClick={() => setTimeRange('year')}
          >
            Year
          </button>
        </div>
      </div>

      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-icon blue">
            <i className="fas fa-microchip"></i>
          </div>
          <div className="stat-label">Total Inspected</div>
          <div className="stat-value">{stats.total_inspected}</div>
          <div className="stat-trend">
            <span className="trend-up">
              <i className="fas fa-arrow-up"></i> 12%
            </span>
            <span>vs last week</span>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon green">
            <i className="fas fa-check-circle"></i>
          </div>
          <div className="stat-label">Pass Rate</div>
          <div className="stat-value">{stats.accuracy.toFixed(1)}<span style={{ fontSize: '1.5rem' }}>%</span></div>
          <div className="stat-trend">
            <span className="trend-up">
              <i className="fas fa-arrow-up"></i> 5%
            </span>
            <span>vs last week</span>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon purple">
            <i className="fas fa-exclamation-triangle"></i>
          </div>
          <div className="stat-label">Total Defects</div>
          <div className="stat-value">
            {Object.values(stats.defect_counts).reduce((a, b) => a + b, 0) - (stats.defect_counts.good || 0)}
          </div>
          <div className="stat-trend">
            <span className="trend-down">
              <i className="fas fa-arrow-down"></i> 8%
            </span>
            <span>vs last week</span>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon orange">
            <i className="fas fa-clock"></i>
          </div>
          <div className="stat-label">Avg. Inspection Time</div>
          <div className="stat-value">1.2<span style={{ fontSize: '1.5rem' }}>s</span></div>
          <div className="stat-trend">
            <span className="trend-up">
              <i className="fas fa-arrow-up"></i> 0.3s
            </span>
            <span>faster</span>
          </div>
        </div>
      </div>

      <div className="charts-row">
        <div className="chart-card">
          <div className="chart-header">
            <div className="chart-title">
              <i className="fas fa-chart-pie" style={{ color: 'var(--primary)' }}></i>
              Defect Distribution
            </div>
            <div className="chart-actions">
              <button className="action-btn" onClick={() => {}}>
                <i className="fas fa-download"></i>
              </button>
            </div>
          </div>
          <div className="chart-container">
            <Pie data={pieData} options={{ responsive: true, maintainAspectRatio: false }} />
          </div>
        </div>

        <div className="chart-card">
          <div className="chart-header">
            <div className="chart-title">
              <i className="fas fa-chart-bar" style={{ color: 'var(--primary)' }}></i>
              Defect Counts
            </div>
            <div className="chart-actions">
              <button className="action-btn" onClick={() => {}}>
                <i className="fas fa-download"></i>
              </button>
            </div>
          </div>
          <div className="chart-container">
            <Bar data={barData} options={{ responsive: true, maintainAspectRatio: false }} />
          </div>
        </div>
      </div>

      <div className="chart-card" style={{ marginBottom: '2rem' }}>
        <div className="chart-header">
          <div className="chart-title">
            <i className="fas fa-chart-line" style={{ color: 'var(--primary)' }}></i>
            Weekly Trend
          </div>
          <div className="chart-actions">
            <button className="action-btn" onClick={() => {}}>
              <i className="fas fa-calendar"></i>
            </button>
          </div>
        </div>
        <div className="chart-container" style={{ height: '300px' }}>
          <Line data={trendData} options={{ responsive: true, maintainAspectRatio: false }} />
        </div>
      </div>

      <div className="history-section">
        <div className="section-header">
          <div className="section-title">
            <i className="fas fa-history" style={{ color: 'var(--primary)' }}></i>
            Recent Inspections
          </div>
          <div className="search-box">
            <i className="fas fa-search"></i>
            <input
              type="text"
              placeholder="Search inspections..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
        </div>

        <div className="table-container">
          <table>
            <thead>
              <tr>
                <th>ID</th>
                <th>Date</th>
                <th>Image</th>
                <th>Defect Type</th>
                <th>Confidence</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredHistory.slice(0, 10).map((item) => (
                <tr key={item.id}>
                  <td>#{item.id}</td>
                  <td>{new Date(item.timestamp).toLocaleDateString()}</td>
                  <td>
                    <img 
                      src={`http://localhost:8000/uploads/${item.image_filename}`} 
                      alt="PCB"
                      style={{ width: '50px', height: '50px', objectFit: 'cover', borderRadius: '8px' }}
                    />
                  </td>
                  <td>{item.defect_class.replace('_', ' ')}</td>
                  <td>{(item.confidence * 100).toFixed(1)}%</td>
                  <td>
                    <span className={`status-badge ${item.defect_class === 'good' ? 'good' : 'defect'}`}>
                      {item.defect_class === 'good' ? 'PASS' : 'FAIL'}
                    </span>
                  </td>
                  <td>
                    <button className="action-btn" onClick={() => viewInspectionDetails(item)}>
                      <i className="fas fa-eye"></i>
                    </button>
                    <button className="action-btn" onClick={() => {}}>
                      <i className="fas fa-download"></i>
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div style={{ display: 'flex', gap: '1rem', marginTop: '2rem' }}>
        <button onClick={downloadReport} className="btn btn-primary">
          <i className="fas fa-file-pdf"></i>
          Download PDF Report
        </button>
        <button onClick={exportCSV} className="btn btn-success">
          <i className="fas fa-file-csv"></i>
          Export CSV
        </button>
        <button className="btn btn-outline">
          <i className="fas fa-share-alt"></i>
          Share Report
        </button>
      </div>

      {showModal && selectedInspection && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal-content" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <div className="modal-title">
                Inspection Details #{selectedInspection.id}
              </div>
              <button className="modal-close" onClick={() => setShowModal(false)}>
                <i className="fas fa-times"></i>
              </button>
            </div>
            <div style={{ display: 'grid', gap: '1rem' }}>
              <img 
                src={`http://localhost:8000/uploads/${selectedInspection.annotated_image}`}
                alt="Inspection result"
                style={{ width: '100%', borderRadius: '8px' }}
              />
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                <div className="detail-item">
                  <div className="detail-label">Defect Type</div>
                  <div className="detail-value">{selectedInspection.defect_class}</div>
                </div>
                <div className="detail-item">
                  <div className="detail-label">Confidence</div>
                  <div className="detail-value">{(selectedInspection.confidence * 100).toFixed(1)}%</div>
                </div>
                <div className="detail-item">
                  <div className="detail-label">Date</div>
                  <div className="detail-value">{new Date(selectedInspection.timestamp).toLocaleString()}</div>
                </div>
                <div className="detail-item">
                  <div className="detail-label">Image</div>
                  <div className="detail-value">{selectedInspection.image_filename}</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default Dashboard;