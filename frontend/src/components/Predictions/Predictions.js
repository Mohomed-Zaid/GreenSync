import React, { useState, useEffect } from 'react';
import axios from '../../api/axios';
import { TrendingUp, TrendingDown, Minus, Zap, Droplet, DollarSign, AlertCircle } from 'lucide-react';
import './Predictions.css';

const Predictions = ({ user }) => {
  const [predictions, setPredictions] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchPredictions();
  }, []);

  const fetchPredictions = async () => {
    try {
      const response = await axios.get('/predictions/next-month');
      setPredictions(response.data);
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to fetch predictions');
    } finally {
      setLoading(false);
    }
  };

  const getTrendIcon = (trend) => {
    if (trend === 'increasing') return <TrendingUp size={24} color="#ef4444" />;
    if (trend === 'decreasing') return <TrendingDown size={24} color="#10b981" />;
    return <Minus size={24} color="#6b7280" />;
  };

  const getConfidenceBadge = (confidence) => {
    const colors = {
      high: '#10b981',
      medium: '#f59e0b',
      low: '#ef4444'
    };
    return (
      <span className="confidence-badge" style={{ background: colors[confidence] }}>
        {confidence.toUpperCase()} CONFIDENCE
      </span>
    );
  };

  if (loading) {
    return (
      <div className="loading">
        <div className="spinner"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="container">
        <div className="alert alert-error">{error}</div>
      </div>
    );
  }

  const hasElectricityData = predictions?.electricity?.prediction !== null;
  const hasWaterData = predictions?.water?.prediction !== null;

  return (
    <div className="predictions">
      <div className="container">
        <div className="page-header">
          <h1>Next Month Predictions 🔮</h1>
          <p>AI-powered forecasts based on your consumption history</p>
        </div>

        {(!hasElectricityData || !hasWaterData) && (
          <div className="alert alert-warning">
            <AlertCircle size={20} />
            {!hasElectricityData && !hasWaterData 
              ? 'Add at least 2 months of consumption data to see predictions'
              : 'Add more consumption data for better prediction accuracy'
            }
          </div>
        )}

        {/* Total Predicted Bill */}
        {(hasElectricityData || hasWaterData) && (
          <div className="prediction-total">
            <DollarSign size={48} />
            <div className="total-amount">
              LKR {predictions.totalPredictedBill.toLocaleString()}
            </div>
            <div className="total-label">Predicted Total Bill Next Month</div>
          </div>
        )}

        <div className="grid grid-2">
          {/* Electricity Prediction */}
          <div className="card">
            <div className="card-header">
              <Zap size={24} color="#f59e0b" />
              <h2 className="card-title">Electricity Prediction</h2>
            </div>
            <div className="prediction-content">
              {hasElectricityData ? (
                <>
                  <div className="prediction-main">
                    <div className="prediction-value">
                      {predictions.electricity.prediction.toFixed(2)}
                      <span className="prediction-unit">units</span>
                    </div>
                    <div className="prediction-bill">
                      LKR {predictions.electricity.predictedBill.toLocaleString()}
                    </div>
                  </div>

                  <div className="prediction-details">
                    <div className="detail-row">
                      <span className="detail-label">Trend</span>
                      <span className="detail-value">
                        {getTrendIcon(predictions.electricity.trend)}
                        {predictions.electricity.trend}
                      </span>
                    </div>
                    <div className="detail-row">
                      <span className="detail-label">Confidence</span>
                      <span className="detail-value">
                        {getConfidenceBadge(predictions.electricity.confidence)}
                      </span>
                    </div>
                    <div className="detail-row">
                      <span className="detail-label">Historical Average</span>
                      <span className="detail-value">
                        {predictions.electricity.historicalAverage} units
                      </span>
                    </div>
                    <div className="detail-row">
                      <span className="detail-label">Data Points</span>
                      <span className="detail-value">
                        {predictions.electricity.dataPoints} months
                      </span>
                    </div>
                  </div>

                  {predictions.electricity.trend === 'increasing' && (
                    <div className="alert alert-warning">
                      ⚠️ Your consumption is trending upward. Check our tips section for ways to reduce usage.
                    </div>
                  )}

                  {predictions.electricity.trend === 'decreasing' && (
                    <div className="alert alert-success">
                      ✅ Great job! Your consumption is decreasing. Keep up the good work!
                    </div>
                  )}
                </>
              ) : (
                <div className="no-prediction">
                  <p>Not enough data for electricity prediction</p>
                  <p className="no-prediction-hint">Add at least 2 months of data</p>
                </div>
              )}
            </div>
          </div>

          {/* Water Prediction */}
          <div className="card">
            <div className="card-header">
              <Droplet size={24} color="#3b82f6" />
              <h2 className="card-title">Water Prediction</h2>
            </div>
            <div className="prediction-content">
              {hasWaterData ? (
                <>
                  <div className="prediction-main">
                    <div className="prediction-value">
                      {predictions.water.prediction.toFixed(2)}
                      <span className="prediction-unit">m³</span>
                    </div>
                    <div className="prediction-bill">
                      LKR {predictions.water.predictedBill.toLocaleString()}
                    </div>
                  </div>

                  <div className="prediction-details">
                    <div className="detail-row">
                      <span className="detail-label">Trend</span>
                      <span className="detail-value">
                        {getTrendIcon(predictions.water.trend)}
                        {predictions.water.trend}
                      </span>
                    </div>
                    <div className="detail-row">
                      <span className="detail-label">Confidence</span>
                      <span className="detail-value">
                        {getConfidenceBadge(predictions.water.confidence)}
                      </span>
                    </div>
                    <div className="detail-row">
                      <span className="detail-label">Historical Average</span>
                      <span className="detail-value">
                        {predictions.water.historicalAverage} m³
                      </span>
                    </div>
                    <div className="detail-row">
                      <span className="detail-label">Data Points</span>
                      <span className="detail-value">
                        {predictions.water.dataPoints} months
                      </span>
                    </div>
                  </div>

                  {predictions.water.trend === 'increasing' && (
                    <div className="alert alert-warning">
                      ⚠️ Your water usage is trending upward. Consider water-saving measures.
                    </div>
                  )}

                  {predictions.water.trend === 'decreasing' && (
                    <div className="alert alert-success">
                      ✅ Excellent! Your water consumption is decreasing. Keep conserving!
                    </div>
                  )}
                </>
              ) : (
                <div className="no-prediction">
                  <p>Not enough data for water prediction</p>
                  <p className="no-prediction-hint">Add at least 2 months of data</p>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* How It Works */}
        <div className="card">
          <div className="card-header">
            <h2 className="card-title">How Predictions Work</h2>
          </div>
          <div className="how-it-works">
            <div className="how-item">
              <span className="how-number">1</span>
              <div>
                <h4>Data Analysis</h4>
                <p>We analyze your past 6 months of consumption patterns</p>
              </div>
            </div>
            <div className="how-item">
              <span className="how-number">2</span>
              <div>
                <h4>Trend Detection</h4>
                <p>Our algorithm identifies increasing, decreasing, or stable trends</p>
              </div>
            </div>
            <div className="how-item">
              <span className="how-number">3</span>
              <div>
                <h4>Prediction</h4>
                <p>Linear regression forecasts your next month's consumption</p>
              </div>
            </div>
            <div className="how-item">
              <span className="how-number">4</span>
              <div>
                <h4>Confidence Score</h4>
                <p>Based on data consistency - more stable patterns = higher confidence</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Predictions;
