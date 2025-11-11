import React, { useState } from 'react';
import axios from '../../api/axios';
import { Zap, Droplet, Calendar, Save, CheckCircle } from 'lucide-react';
import './AddConsumption.css';

const AddConsumption = ({ user }) => {
  const [electricityData, setElectricityData] = useState({
    month: '',
    units_consumed: ''
  });
  const [waterData, setWaterData] = useState({
    month: '',
    cubic_meters_consumed: ''
  });
  const [success, setSuccess] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleElectricitySubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setLoading(true);

    try {
      const response = await axios.post('/consumption/electricity', {
        ...electricityData,
        month: electricityData.month + '-01'
      });
      
      const data = response.data.data;
      const successMsg = `
        ✅ Electricity data saved!
        
        Import Charge: LKR ${data.importCharge.toLocaleString()}
        Fixed Charge: LKR ${data.fixedCharge.toLocaleString()}
        Total Charge: LKR ${data.totalCharge.toLocaleString()}
        SSCL Tax (2.565%): LKR ${data.ssclTax.toLocaleString()}
        
        Total Bill: LKR ${data.totalWithTax.toLocaleString()}
      `;
      
      setSuccess(successMsg);
      setElectricityData({ month: '', units_consumed: '' });
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to save electricity data');
    } finally {
      setLoading(false);
    }
  };

  const handleWaterSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setLoading(true);

    try {
      const response = await axios.post('/consumption/water', {
        ...waterData,
        month: waterData.month + '-01'
      });
      setSuccess(`Water data saved! Bill amount: LKR ${response.data.data.bill_amount.toLocaleString()}`);
      setWaterData({ month: '', cubic_meters_consumed: '' });
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to save water data');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="add-consumption">
      <div className="container">
        <div className="page-header">
          <h1>Add Consumption Data</h1>
          <p>Track your monthly electricity and water usage</p>
        </div>

        {success && (
          <div className="alert alert-success">
            <CheckCircle size={20} />
            {success}
          </div>
        )}

        {error && (
          <div className="alert alert-error">
            {error}
          </div>
        )}

        <div className="grid grid-2">
          {/* Electricity Form */}
          <div className="card">
            <div className="card-header">
              <Zap size={24} color="#f59e0b" />
              <h2 className="card-title">Electricity Consumption</h2>
            </div>
            <form onSubmit={handleElectricitySubmit} className="consumption-form">
              <div className="form-group">
                <label className="form-label">
                  <Calendar size={18} />
                  Month
                </label>
                <input
                  type="month"
                  value={electricityData.month}
                  onChange={(e) => setElectricityData({ ...electricityData, month: e.target.value })}
                  className="form-input"
                  required
                  max={new Date().toISOString().slice(0, 7)}
                />
              </div>

              <div className="form-group">
                <label className="form-label">
                  <Zap size={18} />
                  Units Consumed (kWh)
                </label>
                <input
                  type="number"
                  step="0.01"
                  value={electricityData.units_consumed}
                  onChange={(e) => setElectricityData({ ...electricityData, units_consumed: e.target.value })}
                  className="form-input"
                  placeholder="e.g., 150"
                  required
                  min="0"
                />
              </div>

              <div className="provider-info">
                <span>Provider: {user.electricity_provider}</span>
              </div>

              <button type="submit" className="btn btn-primary btn-full" disabled={loading}>
                <Save size={20} />
                Save Electricity Data
              </button>
            </form>
          </div>

          {/* Water Form */}
          <div className="card">
            <div className="card-header">
              <Droplet size={24} color="#3b82f6" />
              <h2 className="card-title">Water Consumption</h2>
            </div>
            <form onSubmit={handleWaterSubmit} className="consumption-form">
              <div className="form-group">
                <label className="form-label">
                  <Calendar size={18} />
                  Month
                </label>
                <input
                  type="month"
                  value={waterData.month}
                  onChange={(e) => setWaterData({ ...waterData, month: e.target.value })}
                  className="form-input"
                  required
                  max={new Date().toISOString().slice(0, 7)}
                />
              </div>

              <div className="form-group">
                <label className="form-label">
                  <Droplet size={18} />
                  Cubic Meters Consumed (m³)
                </label>
                <input
                  type="number"
                  step="0.01"
                  value={waterData.cubic_meters_consumed}
                  onChange={(e) => setWaterData({ ...waterData, cubic_meters_consumed: e.target.value })}
                  className="form-input"
                  placeholder="e.g., 25"
                  required
                  min="0"
                />
              </div>

              <div className="provider-info">
                <span>Provider: NWSDB</span>
              </div>

              <button type="submit" className="btn btn-primary btn-full" disabled={loading}>
                <Save size={20} />
                Save Water Data
              </button>
            </form>
          </div>
        </div>

        {/* Info Cards */}
        <div className="grid grid-2">
          <div className="info-card">
            <h3>📊 How to Read Your Meter</h3>
            <ul>
              <li>Electricity: Check your meter display for total kWh</li>
              <li>Calculate: Current reading - Previous reading = Units consumed</li>
              <li>Your bill will show the exact units for the month</li>
            </ul>
          </div>

          <div className="info-card">
            <h3>💧 Water Meter Reading</h3>
            <ul>
              <li>Water meters show consumption in cubic meters (m³)</li>
              <li>1 cubic meter = 1,000 liters</li>
              <li>Check your NWSDB bill for accurate monthly consumption</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AddConsumption;
