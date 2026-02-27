import React, { useEffect, useState } from 'react';
import { Pie, Bar } from 'react-chartjs-2';
import { Chart as ChartJS, ArcElement, Tooltip, Legend, CategoryScale, LinearScale, BarElement } from 'chart.js';
import api from '../services/api';
import Navbar from './Navbar';

ChartJS.register(ArcElement, Tooltip, Legend, CategoryScale, LinearScale, BarElement);

function Dashboard() {
  const [stats, setStats] = useState(null);

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      const res = await api.get('/dashboard/stats');
      setStats(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  if (!stats) return <div>Loading...</div>;

  const pieData = {
    labels: Object.keys(stats.defect_counts),
    datasets: [{
      data: Object.values(stats.defect_counts),
      backgroundColor: ['#ff6384', '#36a2eb', '#ffce56', '#4bc0c0']
    }]
  };

  const barData = {
    labels: Object.keys(stats.defect_counts),
    datasets: [{
      label: 'Defect Counts',
      data: Object.values(stats.defect_counts),
      backgroundColor: '#36a2eb'
    }]
  };

  return (
    <div>
      <Navbar />
      <div style={{ padding: 20 }}>
        <h2>Dashboard</h2>
        <p>Total Inspected: {stats.total_inspected}</p>
        <p>Accuracy: {stats.accuracy.toFixed(2)}%</p>
        <div style={{ display: 'flex', gap: 50 }}>
          <div style={{ width: 300, height: 300 }}>
            <Pie data={pieData} />
          </div>
          <div style={{ width: 400, height: 300 }}>
            <Bar data={barData} />
          </div>
        </div>
        <button onClick={() => window.open('http://localhost:8000/report/download')} style={styles.button}>
          Download PDF Report
        </button>
      </div>
    </div>
  );
}

const styles = {
  button: { marginTop: 20, padding: '10px 20px', backgroundColor: '#28a745', color: 'white', border: 'none', cursor: 'pointer' }
};

export default Dashboard;