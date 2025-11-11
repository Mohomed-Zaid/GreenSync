import React, { useState, useEffect } from 'react';
import axios from '../../api/axios';
import { Trophy, Medal, Award, TrendingUp } from 'lucide-react';
import './Leaderboard.css';

const Leaderboard = ({ user }) => {
  const [view, setView] = useState('district');
  const [districtData, setDistrictData] = useState(null);
  const [nationalData, setNationalData] = useState(null);
  const [myScore, setMyScore] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchLeaderboardData();
    fetchMyScore();
  }, []);

  const fetchLeaderboardData = async () => {
    try {
      const [districtRes, nationalRes] = await Promise.all([
        axios.get(`/leaderboard/district/${user.district}`),
        axios.get('/leaderboard/national')
      ]);

      setDistrictData(districtRes.data);
      setNationalData(nationalRes.data);
    } catch (error) {
      console.error('Error fetching leaderboard:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchMyScore = async () => {
    try {
      const response = await axios.get('/leaderboard/my-score');
      setMyScore(response.data.latest);
    } catch (error) {
      console.error('Error fetching score:', error);
    }
  };

  const getRankIcon = (rank) => {
    if (rank === 1) return <Trophy size={24} color="#fbbf24" />;
    if (rank === 2) return <Medal size={24} color="#9ca3af" />;
    if (rank === 3) return <Medal size={24} color="#d97706" />;
    return <span className="rank-number">{rank}</span>;
  };

  const getRankClass = (rank) => {
    if (rank === 1) return 'rank-gold';
    if (rank === 2) return 'rank-silver';
    if (rank === 3) return 'rank-bronze';
    return '';
  };

  const getScoreColor = (score) => {
    if (score >= 85) return '#10b981';
    if (score >= 70) return '#3b82f6';
    if (score >= 50) return '#f59e0b';
    return '#ef4444';
  };

  const currentData = view === 'district' ? districtData : nationalData;

  if (loading) {
    return (
      <div className="loading">
        <div className="spinner"></div>
      </div>
    );
  }

  return (
    <div className="leaderboard">
      <div className="container">
        <div className="page-header">
          <h1>Leaderboard 🏆</h1>
          <p>See how you rank among sustainable households</p>
        </div>

        {/* My Score Card */}
        {myScore && (
          <div className="my-score-card">
            <div className="score-section">
              <Award size={32} color="#10b981" />
              <div>
                <div className="score-label">Your Efficiency Score</div>
                <div className="score-value" style={{ color: getScoreColor(myScore.overall_score) }}>
                  {myScore.overall_score}
                </div>
              </div>
            </div>
            <div className="score-breakdown">
              <div className="score-item">
                <span>⚡ Electricity</span>
                <span className="score-badge" style={{ background: getScoreColor(myScore.electricity_score) }}>
                  {myScore.electricity_score}
                </span>
              </div>
              <div className="score-item">
                <span>💧 Water</span>
                <span className="score-badge" style={{ background: getScoreColor(myScore.water_score) }}>
                  {myScore.water_score}
                </span>
              </div>
            </div>
            <div className="rank-info">
              <div className="rank-item">
                <span>District Rank</span>
                <span className="rank-badge">#{districtData?.userRank || 'N/A'}</span>
              </div>
              <div className="rank-item">
                <span>National Rank</span>
                <span className="rank-badge">#{nationalData?.userRank || 'N/A'}</span>
              </div>
            </div>
          </div>
        )}

        {/* View Toggle */}
        <div className="view-toggle">
          <button
            className={`toggle-btn ${view === 'district' ? 'active' : ''}`}
            onClick={() => setView('district')}
          >
            📍 {user.district} District
          </button>
          <button
            className={`toggle-btn ${view === 'national' ? 'active' : ''}`}
            onClick={() => setView('national')}
          >
            🇱🇰 National
          </button>
        </div>

        {/* Leaderboard Table */}
        <div className="card">
          <div className="card-header">
            <TrendingUp size={24} color="#10b981" />
            <h2 className="card-title">
              {view === 'district' ? `${user.district} Top Performers` : 'National Top Performers'}
            </h2>
          </div>

          {currentData?.leaderboard?.length > 0 ? (
            <div className="leaderboard-table">
              {currentData.leaderboard.map((entry) => (
                <div key={entry.rank} className={`leaderboard-row ${getRankClass(entry.rank)}`}>
                  <div className="rank-cell">
                    {getRankIcon(entry.rank)}
                  </div>
                  <div className="name-cell">
                    <div className="name">{entry.name}</div>
                    {view === 'national' && (
                      <div className="district-tag">{entry.district}</div>
                    )}
                  </div>
                  <div className="score-cell">
                    <div className="score" style={{ color: getScoreColor(entry.score) }}>
                      {entry.score}
                    </div>
                    <div className="rating">{entry.rating}</div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="no-data">
              <p>No leaderboard data available yet</p>
              <p className="no-data-hint">Be the first to add consumption data!</p>
            </div>
          )}
        </div>

        {/* Info Section */}
        <div className="grid grid-2">
          <div className="info-card">
            <h3>🎯 How Scoring Works</h3>
            <ul>
              <li>Scores range from 0-100 (higher is better)</li>
              <li>Based on consumption per household member</li>
              <li>Compares against Sri Lankan benchmarks</li>
              <li>Updated monthly with new data</li>
            </ul>
          </div>

          <div className="info-card">
            <h3>🏅 Score Ratings</h3>
            <ul>
              <li><span style={{ color: '#10b981' }}>●</span> 85-100: Excellent</li>
              <li><span style={{ color: '#3b82f6' }}>●</span> 70-84: Good</li>
              <li><span style={{ color: '#f59e0b' }}>●</span> 50-69: Average</li>
              <li><span style={{ color: '#ef4444' }}>●</span> Below 50: Needs Improvement</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Leaderboard;
