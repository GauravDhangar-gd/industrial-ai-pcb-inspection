import React, { useState, useEffect } from 'react';
import api from '../services/api';
import { toast } from '../utils/toast';

function Reports() {
  const [reportType, setReportType] = useState('summary');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [includeStats, setIncludeStats] = useState(true);
  const [includeImages, setIncludeImages] = useState(true);
  const [includeDefects, setIncludeDefects] = useState(true);
  const [includeRecommendations, setIncludeRecommendations] = useState(true);
  const [recentReports, setRecentReports] = useState([]);
  const [generating, setGenerating] = useState(false);

  // Load recent reports from localStorage (or backend)
  useEffect(() => {
    const saved = localStorage.getItem('recentReports');
    if (saved) {
      setRecentReports(JSON.parse(saved));
    }
  }, []);

  const saveRecentReport = (report) => {
    const updated = [report, ...recentReports].slice(0, 5);
    setRecentReports(updated);
    localStorage.setItem('recentReports', JSON.stringify(updated));
  };

  const generateReport = async () => {
    if (!startDate || !endDate) {
      toast.warning('Please select both start and end dates');
      return;
    }

    setGenerating(true);
    try {
      // Build query parameters
      const params = new URLSearchParams({
        start_date: startDate,
        end_date: endDate,
        report_type: reportType,
        include_stats: includeStats,
        include_images: includeImages,
        include_defects: includeDefects,
        include_recommendations: includeRecommendations
      });

      const response = await api.get(`/report/generate?${params.toString()}`, {
        responseType: 'blob'
      });

      // Download the file
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      const filename = `report_${reportType}_${startDate}_${endDate}.pdf`;
      link.setAttribute('download', filename);
      document.body.appendChild(link);
      link.click();
      link.remove();

      // Save to recent reports
      const newReport = {
        id: Date.now(),
        name: filename,
        date: new Date().toLocaleDateString(),
        type: reportType
      };
      saveRecentReport(newReport);

      toast.success('Report generated successfully');
    } catch (err) {
      toast.error('Failed to generate report');
    } finally {
      setGenerating(false);
    }
  };

  const downloadRecent = (report) => {
    // In a real app, you'd have the actual file stored; here we simulate download
    toast.info(`Downloading ${report.name}`);
  };

  return (
    <div className="reports-container">
      <h1><i className="fas fa-file-alt"></i> Reports</h1>

      <div className="reports-grid">
        {/* Generate Report Form */}
        <div className="reports-card">
          <h2>Generate Report</h2>
          <form onSubmit={(e) => { e.preventDefault(); generateReport(); }}>
            <div className="form-group">
              <label>Report Type</label>
              <select className="form-control" value={reportType} onChange={(e) => setReportType(e.target.value)}>
                <option value="summary">Summary Report</option>
                <option value="detailed">Detailed Report</option>
                <option value="defect-analysis">Defect Analysis</option>
              </select>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label>Start Date</label>
                <input type="date" className="form-control" value={startDate} onChange={(e) => setStartDate(e.target.value)} required />
              </div>
              <div className="form-group">
                <label>End Date</label>
                <input type="date" className="form-control" value={endDate} onChange={(e) => setEndDate(e.target.value)} required />
              </div>
            </div>

            <div className="form-group">
              <label>Include in Report:</label>
              <div className="checkbox-group">
                <label className="checkbox-item">
                  <input type="checkbox" checked={includeStats} onChange={(e) => setIncludeStats(e.target.checked)} />
                  <span>Statistics & Charts</span>
                </label>
                <label className="checkbox-item">
                  <input type="checkbox" checked={includeImages} onChange={(e) => setIncludeImages(e.target.checked)} />
                  <span>Inspection Images</span>
                </label>
                <label className="checkbox-item">
                  <input type="checkbox" checked={includeDefects} onChange={(e) => setIncludeDefects(e.target.checked)} />
                  <span>Defect Details</span>
                </label>
                <label className="checkbox-item">
                  <input type="checkbox" checked={includeRecommendations} onChange={(e) => setIncludeRecommendations(e.target.checked)} />
                  <span>Recommendations</span>
                </label>
              </div>
            </div>

            <button type="submit" className="btn btn-primary" disabled={generating}>
              {generating ? <i className="fas fa-spinner fa-spin"></i> : <i className="fas fa-chart-line"></i>}
              Generate Report
            </button>
          </form>
        </div>

        {/* Recent Reports List */}
        <div className="reports-card">
          <h2>Recent Reports</h2>
          {recentReports.length === 0 ? (
            <p style={{ textAlign: 'center', color: 'var(--gray)' }}>No recent reports</p>
          ) : (
            <ul className="recent-list">
              {recentReports.map(report => (
                <li key={report.id}>
                  <div>
                    <i className="fas fa-file-pdf"></i>
                    <strong>{report.name}</strong>
                    <small>{report.date} • {report.type}</small>
                  </div>
                  <button className="action-btn" onClick={() => downloadRecent(report)}>
                    <i className="fas fa-download"></i>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}

export default Reports;