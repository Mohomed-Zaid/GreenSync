import React, { useState, useEffect } from 'react';
import axios from '../../api/axios';
import { Trash2, Calendar, Zap, Droplet, AlertCircle } from 'lucide-react';
import './ConsumptionHistory.css';

const ConsumptionHistory = () => {
  const [history, setHistory] = useState({ electricity: [], water: [] });
  const [loading, setLoading] = useState(true);
  const [deleteLoading, setDeleteLoading] = useState(false);
  const [message, setMessage] = useState({ type: '', text: '' });

  useEffect(() => {
    fetchHistory();
  }, []);

  const fetchHistory = async () => {
    try {
      const response = await axios.get('/consumption/history?limit=12');
      setHistory(response.data);
    } catch (error) {
      console.error('Error fetching history:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (type, month) => {
    if (!window.confirm(`Are you sure you want to delete this ${type} record?`)) {
      return;
    }

    setDeleteLoading(true);
    setMessage({ type: '', text: '' });

    try {
      await axios.delete(`/consumption/${type}/${month}`);
      setMessage({ type: 'success', text: `${type} record deleted successfully` });
      fetchHistory(); // Refresh the list
    } catch (error) {
      setMessage({ type: 'error', text: error.response?.data?.error || 'Failed to delete record' });
    } finally {
      setDeleteLoading(false);
    }
  };

  const handleDeleteAll = async () => {
    if (!window.confirm('⚠️ WARNING: This will delete ALL your consumption data. This action cannot be undone. Are you sure?')) {
      return;
    }

    setDeleteLoading(true);
    setMessage({ type: '', text: '' });

    try {
      await axios.delete('/consumption/all');
      setMessage({ type: 'success', text: 'All consumption data deleted successfully' });
      fetchHistory(); // Refresh the list
    } catch (error) {
      setMessage({ type: 'error', text: error.response?.data?.error || 'Failed to delete data' });
    } finally {
      setDeleteLoading(false);
    }
  };

  const formatMonth = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
  };

  if (loading) {
    return (
      <div className="loading">
        <div className="spinner"></div>
      </div>
    );
  }

  return (
    <div className="consumption-history">
      <div className="container">
        <div className="page-header">
          <h1>Consumption History</h1>
          <p>View and manage your consumption records</p>
        </div>

        {message.text && (
          <div className={`alert alert-${message.type}`}>
            {message.text}
          </div>
        )}

        {/* Delete All Button */}
        {(history.electricity.length > 0 || history.water.length > 0) && (
          <div className="delete-all-section">
            <button 
              onClick={handleDeleteAll} 
              className="btn-delete-all"
              disabled={deleteLoading}
            >
              <Trash2 size={20} />
              Delete All Data
            </button>
            <p className="warning-text">
              <AlertCircle size={16} />
              This will permanently delete all your consumption records
            </p>
          </div>
        )}

        <div className="grid grid-2">
          {/* Electricity History */}
          <div className="card">
            <div className="card-header">
              <Zap size={24} color="#f59e0b" />
              <h2 className="card-title">Electricity History</h2>
            </div>
            <div className="history-list">
              {history.electricity.length > 0 ? (
                history.electricity.map((record) => (
                  <div key={record.month} className="history-item">
                    <div className="history-info">
                      <div className="history-month">
                        <Calendar size={18} />
                        {formatMonth(record.month)}
                      </div>
                      <div className="history-details">
                        <span className="consumption">{record.units_consumed} units</span>
                        <span className="bill">LKR {record.bill_amount.toLocaleString()}</span>
                      </div>
                    </div>
                    <button
                      onClick={() => handleDelete('electricity', record.month)}
                      className="btn-delete"
                      disabled={deleteLoading}
                      title="Delete this record"
                    >
                      <Trash2 size={18} />
                    </button>
                  </div>
                ))
              ) : (
                <div className="no-data">No electricity records found</div>
              )}
            </div>
          </div>

          {/* Water History */}
          <div className="card">
            <div className="card-header">
              <Droplet size={24} color="#3b82f6" />
              <h2 className="card-title">Water History</h2>
            </div>
            <div className="history-list">
              {history.water.length > 0 ? (
                history.water.map((record) => (
                  <div key={record.month} className="history-item">
                    <div className="history-info">
                      <div className="history-month">
                        <Calendar size={18} />
                        {formatMonth(record.month)}
                      </div>
                      <div className="history-details">
                        <span className="consumption">{record.cubic_meters_consumed} m³</span>
                        <span className="bill">LKR {record.bill_amount.toLocaleString()}</span>
                      </div>
                    </div>
                    <button
                      onClick={() => handleDelete('water', record.month)}
                      className="btn-delete"
                      disabled={deleteLoading}
                      title="Delete this record"
                    >
                      <Trash2 size={18} />
                    </button>
                  </div>
                ))
              ) : (
                <div className="no-data">No water records found</div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ConsumptionHistory;
