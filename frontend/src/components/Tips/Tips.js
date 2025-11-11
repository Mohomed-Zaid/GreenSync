import React, { useState, useEffect } from 'react';
import axios from '../../api/axios';
import { Lightbulb, Zap, Droplet, Sun, AlertCircle } from 'lucide-react';
import './Tips.css';

const Tips = ({ user }) => {
  const [personalizedTips, setPersonalizedTips] = useState([]);
  const [seasonalTips, setSeasonalTips] = useState(null);
  const [applianceTips, setApplianceTips] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('personalized');

  useEffect(() => {
    fetchTips();
  }, []);

  const fetchTips = async () => {
    try {
      const [personalizedRes, applianceRes] = await Promise.all([
        axios.get('/tips/personalized'),
        axios.get('/tips/appliances')
      ]);

      setPersonalizedTips(personalizedRes.data.personalizedTips);
      setSeasonalTips(personalizedRes.data.seasonalTips);
      setApplianceTips(applianceRes.data);
    } catch (error) {
      console.error('Error fetching tips:', error);
    } finally {
      setLoading(false);
    }
  };

  const getPriorityColor = (priority) => {
    const colors = {
      high: '#ef4444',
      medium: '#f59e0b',
      low: '#10b981'
    };
    return colors[priority] || '#6b7280';
  };

  const getCategoryIcon = (category) => {
    if (category === 'electricity') return <Zap size={24} color="#f59e0b" />;
    if (category === 'water') return <Droplet size={24} color="#3b82f6" />;
    return <Lightbulb size={24} color="#10b981" />;
  };

  if (loading) {
    return (
      <div className="loading">
        <div className="spinner"></div>
      </div>
    );
  }

  return (
    <div className="tips">
      <div className="container">
        <div className="page-header">
          <h1>Sustainability Tips 💡</h1>
          <p>Practical advice to reduce consumption and save money</p>
        </div>

        {/* Seasonal Tips Banner */}
        {seasonalTips && (
          <div className="seasonal-banner">
            <Sun size={32} />
            <div>
              <h3>{seasonalTips.season} Season Tips</h3>
              <ul>
                {seasonalTips.tips.map((tip, index) => (
                  <li key={index}>{tip}</li>
                ))}
              </ul>
            </div>
          </div>
        )}

        {/* Tab Navigation */}
        <div className="tabs">
          <button
            className={`tab ${activeTab === 'personalized' ? 'active' : ''}`}
            onClick={() => setActiveTab('personalized')}
          >
            🎯 Personalized Tips
          </button>
          <button
            className={`tab ${activeTab === 'appliances' ? 'active' : ''}`}
            onClick={() => setActiveTab('appliances')}
          >
            🔌 Appliance Tips
          </button>
        </div>

        {/* Personalized Tips */}
        {activeTab === 'personalized' && (
          <div className="tips-content">
            {personalizedTips.length > 0 ? (
              personalizedTips.map((tip, index) => (
                <div key={index} className="tip-card">
                  <div className="tip-header">
                    {getCategoryIcon(tip.category)}
                    <div className="tip-header-content">
                      <h3>{tip.title}</h3>
                      <span
                        className="priority-badge"
                        style={{ background: getPriorityColor(tip.priority) }}
                      >
                        {tip.priority.toUpperCase()} PRIORITY
                      </span>
                    </div>
                  </div>
                  <p className="tip-description">{tip.description}</p>
                  <div className="tip-actions">
                    <h4>Action Steps:</h4>
                    <ul>
                      {tip.actions.map((action, idx) => (
                        <li key={idx}>{action}</li>
                      ))}
                    </ul>
                  </div>
                  {tip.potentialSavings && (
                    <div className="tip-savings">
                      💰 Potential Savings: {tip.potentialSavings}
                    </div>
                  )}
                </div>
              ))
            ) : (
              <div className="no-tips">
                <AlertCircle size={48} color="#9ca3af" />
                <p>Add consumption data to get personalized tips</p>
              </div>
            )}
          </div>
        )}

        {/* Appliance Tips */}
        {activeTab === 'appliances' && applianceTips && (
          <div className="tips-content">
            <div className="grid grid-2">
              <div className="appliance-card">
                <div className="appliance-icon">❄️</div>
                <h3>Refrigerator</h3>
                <ul>
                  {applianceTips.refrigerator.map((tip, idx) => (
                    <li key={idx}>{tip}</li>
                  ))}
                </ul>
              </div>

              <div className="appliance-card">
                <div className="appliance-icon">❄️</div>
                <h3>Air Conditioner</h3>
                <ul>
                  {applianceTips.airConditioner.map((tip, idx) => (
                    <li key={idx}>{tip}</li>
                  ))}
                </ul>
              </div>

              <div className="appliance-card">
                <div className="appliance-icon">👕</div>
                <h3>Washing Machine</h3>
                <ul>
                  {applianceTips.washingMachine.map((tip, idx) => (
                    <li key={idx}>{tip}</li>
                  ))}
                </ul>
              </div>

              <div className="appliance-card">
                <div className="appliance-icon">🚿</div>
                <h3>Water Heater</h3>
                <ul>
                  {applianceTips.waterHeater.map((tip, idx) => (
                    <li key={idx}>{tip}</li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        )}

        {/* General Tips */}
        <div className="card">
          <div className="card-header">
            <Lightbulb size={24} color="#10b981" />
            <h2 className="card-title">Quick Energy & Water Saving Tips</h2>
          </div>
          <div className="quick-tips-grid">
            <div className="quick-tip">
              <span className="quick-tip-icon">💡</span>
              <p>Switch to LED bulbs - save up to 75% on lighting costs</p>
            </div>
            <div className="quick-tip">
              <span className="quick-tip-icon">🚿</span>
              <p>Fix leaky taps - a drip can waste 15L per day</p>
            </div>
            <div className="quick-tip">
              <span className="quick-tip-icon">🌡️</span>
              <p>Set AC to 24-26°C for optimal comfort and efficiency</p>
            </div>
            <div className="quick-tip">
              <span className="quick-tip-icon">🔌</span>
              <p>Unplug devices when not in use to avoid phantom power</p>
            </div>
            <div className="quick-tip">
              <span className="quick-tip-icon">💧</span>
              <p>Collect rainwater for gardening and cleaning</p>
            </div>
            <div className="quick-tip">
              <span className="quick-tip-icon">☀️</span>
              <p>Use natural lighting during daytime hours</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Tips;
