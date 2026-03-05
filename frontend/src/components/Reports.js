import React, { useState } from 'react';
import api from '../services/api';
import { toast } from '../utils/toast';

function Reports() {
  const [dateRange, setDateRange] = useState({
    start: new Date(Date.now() - 7*24*60*60*1000).toISOString().split('T')[0],
    end: new Date().toISOString().split('T')[0]
  });
  const [reportType, setReportType] = useState('summary');
  const [loading, setLoading] = useState(false);

  const generateReport = async () => {
    setLoading(true);
    try {
      const response = await api.get('/report/download', {
        params: {
          start_date: dateRange.start,
          end_date: dateRange.end,
          type: reportType
        },
        responseType: 'blob'
      });
      
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `report_${dateRange.start}_to_${dateRange.end}.pdf`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      toast.success('Report generated successfully');
    } catch (err) {
      toast.error('Failed to generate report');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="reports-container">
      <h1>
        <i className="fas fa-file-alt"></i>
        Reports
      </h1>

      <div className="reports-card">
        <h3>Generate Report</h3>
        
        <div className="form-group">
          <label>Report Type</label>
          <select value={reportType} onChange={(e) => setReportType(e.target.value)}>
            <option value="summary">Summary Report</option>
            <option value="detailed">Detailed Report</option>
            <option value="defects">Defects Analysis</option>
            <option value="quality">Quality Metrics</option>
          </select>
        </div>

        <div className="date-range">
          <div className="form-group">
            <label>Start Date</label>
            <input 
              type="date" 
              value={dateRange.start}
              onChange={(e) => setDateRange({...dateRange, start: e.target.value})}
            />
          </div>
          <div className="form-group">
            <label>End Date</label>
            <input 
              type="date" 
              value={dateRange.end}
              onChange={(e) => setDateRange({...dateRange, end: e.target.value})}
            />
          </div>
        </div>

        <div className="report-options">
          <h4>Include in Report:</h4>
          <label>
            <input type="checkbox" defaultChecked /> Statistics & Charts
          </label>
          <label>
            <input type="checkbox" defaultChecked /> Inspection Images
          </label>
          <label>
            <input type="checkbox" defaultChecked /> Defect Details
          </label>
          <label>
            <input type="checkbox" defaultChecked /> Recommendations
          </label>
        </div>

        <button 
          onClick={generateReport} 
          className="btn btn-primary"
          disabled={loading}
        >
          {loading ? 'Generating...' : 'Generate Report'}
        </button>
      </div>

      <div className="recent-reports">
        <h3>Recent Reports</h3>
        <div className="report-list">
          <div className="report-item">
            <i className="fas fa-file-pdf"></i>
            <div>
              <h4>Weekly Report - March 2024</h4>
              <p>Generated on 2024-03-05</p>
            </div>
            <button className="btn btn-outline">Download</button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Reports;