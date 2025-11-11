// Prediction Engine for forecasting next month's consumption
const db = require('../config/database');

/**
 * Simple linear regression for prediction
 */
function linearRegression(data) {
  const n = data.length;
  if (n === 0) return null;

  let sumX = 0, sumY = 0, sumXY = 0, sumX2 = 0;

  data.forEach((point, index) => {
    const x = index;
    const y = point;
    sumX += x;
    sumY += y;
    sumXY += x * y;
    sumX2 += x * x;
  });

  const slope = (n * sumXY - sumX * sumY) / (n * sumX2 - sumX * sumX);
  const intercept = (sumY - slope * sumX) / n;

  return { slope, intercept };
}

/**
 * Predict next month's electricity consumption
 */
async function predictElectricityConsumption(userId) {
  try {
    const [rows] = await db.query(
      `SELECT units_consumed, month 
       FROM electricity_consumption 
       WHERE user_id = ? 
       ORDER BY month DESC 
       LIMIT 6`,
      [userId]
    );

    if (rows.length < 2) {
      return { prediction: null, confidence: 'low', message: 'Insufficient data for prediction' };
    }

    const consumptionData = rows.reverse().map(row => parseFloat(row.units_consumed));
    const regression = linearRegression(consumptionData);

    if (!regression) {
      return { prediction: null, confidence: 'low', message: 'Unable to calculate prediction' };
    }

    // Predict next value
    const nextIndex = consumptionData.length;
    const prediction = regression.slope * nextIndex + regression.intercept;

    // Calculate confidence based on data variance
    const avg = consumptionData.reduce((a, b) => a + b, 0) / consumptionData.length;
    const variance = consumptionData.reduce((sum, val) => sum + Math.pow(val - avg, 2), 0) / consumptionData.length;
    const stdDev = Math.sqrt(variance);
    const coefficientOfVariation = (stdDev / avg) * 100;

    let confidence = 'high';
    if (coefficientOfVariation > 30) confidence = 'low';
    else if (coefficientOfVariation > 15) confidence = 'medium';

    return {
      prediction: Math.max(0, parseFloat(prediction.toFixed(2))),
      confidence,
      trend: regression.slope > 0 ? 'increasing' : 'decreasing',
      historicalAverage: parseFloat(avg.toFixed(2)),
      dataPoints: rows.length
    };
  } catch (error) {
    console.error('Error predicting electricity consumption:', error);
    throw error;
  }
}

/**
 * Predict next month's water consumption
 */
async function predictWaterConsumption(userId) {
  try {
    const [rows] = await db.query(
      `SELECT cubic_meters_consumed, month 
       FROM water_consumption 
       WHERE user_id = ? 
       ORDER BY month DESC 
       LIMIT 6`,
      [userId]
    );

    if (rows.length < 2) {
      return { prediction: null, confidence: 'low', message: 'Insufficient data for prediction' };
    }

    const consumptionData = rows.reverse().map(row => parseFloat(row.cubic_meters_consumed));
    const regression = linearRegression(consumptionData);

    if (!regression) {
      return { prediction: null, confidence: 'low', message: 'Unable to calculate prediction' };
    }

    const nextIndex = consumptionData.length;
    const prediction = regression.slope * nextIndex + regression.intercept;

    const avg = consumptionData.reduce((a, b) => a + b, 0) / consumptionData.length;
    const variance = consumptionData.reduce((sum, val) => sum + Math.pow(val - avg, 2), 0) / consumptionData.length;
    const stdDev = Math.sqrt(variance);
    const coefficientOfVariation = (stdDev / avg) * 100;

    let confidence = 'high';
    if (coefficientOfVariation > 30) confidence = 'low';
    else if (coefficientOfVariation > 15) confidence = 'medium';

    return {
      prediction: Math.max(0, parseFloat(prediction.toFixed(2))),
      confidence,
      trend: regression.slope > 0 ? 'increasing' : 'decreasing',
      historicalAverage: parseFloat(avg.toFixed(2)),
      dataPoints: rows.length
    };
  } catch (error) {
    console.error('Error predicting water consumption:', error);
    throw error;
  }
}

module.exports = {
  predictElectricityConsumption,
  predictWaterConsumption
};
