import React, { useState, useEffect } from 'react';
import axios from '../../api/axios';
import { Line } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler
} from 'chart.js';
import { Zap, Droplet, TrendingUp, Award, DollarSign } from 'lucide-react';
import './Dashboard.css';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler
);

const Dashboard = ({ user }) => {
  const [summary, setSummary] = useState(null);
  const [history, setHistory] = useState({ electricity: [], water: [] });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      const [summaryRes, historyRes] = await Promise.all([
        axios.get('/consumption/summary'),
        axios.get('/consumption/history?limit=6')
      ]);

      setSummary(summaryRes.data);
      setHistory(historyRes.data);
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  const getScoreColor = (score) => {
    if (score >= 85) return '#10b981';
    if (score >= 70) return '#3b82f6';
    if (score >= 50) return '#f59e0b';
    return '#ef4444';
  };

  const getScoreLabel = (score) => {
    if (score >= 85) return 'Excellent';
    if (score >= 70) return 'Good';
    if (score >= 50) return 'Average';
    return 'Needs Improvement';
  };

  const electricityChartData = {
    labels: history.electricity.map(item => 
      new Date(item.month).toLocaleDateString('en-US', { month: 'short', year: 'numeric' })
    ),
    datasets: [
      {
        label: 'Electricity (Units)',
        data: history.electricity.map(item => item.units_consumed),
        borderColor: '#f59e0b',
        backgroundColor: 'rgba(245, 158, 11, 0.1)',
        fill: true,
        tension: 0.4
      }
    ]
  };

  const waterChartData = {
    labels: history.water.map(item => 
      new Date(item.month).toLocaleDateString('en-US', { month: 'short', year: 'numeric' })
    ),
    datasets: [
      {
        label: 'Water (m³)',
        data: history.water.map(item => item.cubic_meters_consumed),
        borderColor: '#3b82f6',
        backgroundColor: 'rgba(59, 130, 246, 0.1)',
        fill: true,
        tension: 0.4
      }
    ]
  };

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        display: false
      },
      tooltip: {
        backgroundColor: 'rgba(0, 0, 0, 0.8)',
        padding: 12,
        borderRadius: 8
      }
    },
    scales: {
      y: {
        beginAtZero: true,
        grid: {
          color: 'rgba(0, 0, 0, 0.05)'
        }
      },
      x: {
        grid: {
          display: false
        }
      }
    }
  };

  if (loading) {
    return (
      <div className="loading">
        <div className="spinner"></div>
      </div>
    );
  }

  return (
    <div className="dashboard">
      <div className="container">
        <div className="dashboard-header">
          <h1>Welcome back, {user.name}! 🌿</h1>
          <p>Here's your sustainability overview</p>
        </div>

        {/* Stats Overview */}
        <div className="grid grid-3">
          <div className="stat-card" style={{ background: 'linear-gradient(135deg, #f59e0b 0%, #d97706 100%)' }}>
            <Zap size={32} />
            <div className="stat-value">
              {summary?.current?.electricity?.units_consumed || 0}
            </div>
            <div className="stat-label">Units This Month</div>
            <div className="stat-sublabel">
              LKR {summary?.current?.electricity?.bill_amount?.toLocaleString() || 0}
            </div>
          </div>

          <div className="stat-card" style={{ background: 'linear-gradient(135deg, #3b82f6 0%, #2563eb 100%)' }}>
            <Droplet size={32} />
            <div className="stat-value">
              {summary?.current?.water?.cubic_meters_consumed || 0}
            </div>
            <div className="stat-label">m³ This Month</div>
            <div className="stat-sublabel">
              LKR {summary?.current?.water?.bill_amount?.toLocaleString() || 0}
            </div>
          </div>

          <div className="stat-card" style={{ background: `linear-gradient(135deg, ${getScoreColor(summary?.efficiency?.overall_score || 0)} 0%, ${getScoreColor(summary?.efficiency?.overall_score || 0)}dd 100%)` }}>
            <Award size={32} />
            <div className="stat-value">
              {summary?.efficiency?.overall_score || 0}
            </div>
            <div className="stat-label">Efficiency Score</div>
            <div className="stat-sublabel">
              {getScoreLabel(summary?.efficiency?.overall_score || 0)}
            </div>
          </div>
        </div>

        {/* 6 Month Total */}
        <div className="card">
          <div className="card-header">
            <DollarSign size={24} color="#10b981" />
            <h2 className="card-title">6-Month Total Spending</h2>
          </div>
          <div className="spending-grid">
            <div className="spending-item">
              <span className="spending-label">Electricity</span>
              <span className="spending-value">
                LKR {summary?.sixMonthTotal?.electricity?.toLocaleString() || 0}
              </span>
            </div>
            <div className="spending-item">
              <span className="spending-label">Water</span>
              <span className="spending-value">
                LKR {summary?.sixMonthTotal?.water?.toLocaleString() || 0}
              </span>
            </div>
            <div className="spending-item spending-total">
              <span className="spending-label">Total</span>
              <span className="spending-value">
                LKR {summary?.sixMonthTotal?.combined?.toLocaleString() || 0}
              </span>
            </div>
          </div>
        </div>

        {/* Charts */}
        <div className="grid grid-2">
          <div className="card">
            <div className="card-header">
              <Zap size={24} color="#f59e0b" />
              <h2 className="card-title">Electricity Consumption Trend</h2>
            </div>
            <div className="chart-container">
              {history.electricity.length > 0 ? (
                <Line data={electricityChartData} options={chartOptions} />
              ) : (
                <div className="no-data">No electricity data available</div>
              )}
            </div>
          </div>

          <div className="card">
            <div className="card-header">
              <Droplet size={24} color="#3b82f6" />
              <h2 className="card-title">Water Consumption Trend</h2>
            </div>
            <div className="chart-container">
              {history.water.length > 0 ? (
                <Line data={waterChartData} options={chartOptions} />
              ) : (
                <div className="no-data">No water data available</div>
              )}
            </div>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="card">
          <div className="card-header">
            <TrendingUp size={24} color="#10b981" />
            <h2 className="card-title">Quick Actions</h2>
          </div>
          <div className="quick-actions">
            <a href="/add-consumption" className="action-button">
              <span>📊</span>
              <span>Add Consumption Data</span>
            </a>
            <a href="/predictions" className="action-button">
              <span>🔮</span>
              <span>View Predictions</span>
            </a>
            <a href="/tips" className="action-button">
              <span>💡</span>
              <span>Get Saving Tips</span>
            </a>
            <a href="/leaderboard" className="action-button">
              <span>🏆</span>
              <span>Check Leaderboard</span>
            </a>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
