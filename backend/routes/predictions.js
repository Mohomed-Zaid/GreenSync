const express = require('express');
const router = express.Router();
const authenticateToken = require('../middleware/auth');
const { predictElectricityConsumption, predictWaterConsumption } = require('../utils/predictionEngine');
const { calculateElectricityBill, calculateWaterBill } = require('../utils/tariffCalculator');
const db = require('../config/database');

// Get predictions for next month
router.get('/next-month', authenticateToken, async (req, res) => {
  try {
    const userId = req.user.id;

    // Get user's electricity provider
    const [userRows] = await db.query('SELECT electricity_provider FROM users WHERE id = ?', [userId]);
    const provider = userRows[0].electricity_provider;

    // Get electricity prediction
    const electricityPrediction = await predictElectricityConsumption(userId);
    
    // Get water prediction
    const waterPrediction = await predictWaterConsumption(userId);

    // Calculate predicted bills
    let predictedElectricityBill = null;
    let predictedWaterBill = null;

    if (electricityPrediction.prediction) {
      predictedElectricityBill = await calculateElectricityBill(electricityPrediction.prediction, provider);
    }

    if (waterPrediction.prediction) {
      predictedWaterBill = await calculateWaterBill(waterPrediction.prediction);
    }

    res.json({
      electricity: {
        ...electricityPrediction,
        predictedBill: predictedElectricityBill,
        provider
      },
      water: {
        ...waterPrediction,
        predictedBill: predictedWaterBill
      },
      totalPredictedBill: (predictedElectricityBill || 0) + (predictedWaterBill || 0)
    });
  } catch (error) {
    console.error('Error generating predictions:', error);
    res.status(500).json({ error: 'Failed to generate predictions' });
  }
});

module.exports = router;
