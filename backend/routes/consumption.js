const express = require('express');
const router = express.Router();
const db = require('../config/database');
const authenticateToken = require('../middleware/auth');
const { calculateElectricityBill, calculateElectricityBillDetailed, calculateWaterBill, getTariffBreakdown } = require('../utils/tariffCalculator');
const { calculateUserEfficiency } = require('../utils/efficiencyScorer');

// Add electricity consumption
router.post('/electricity', authenticateToken, async (req, res) => {
  try {
    const { month, units_consumed } = req.body;
    const userId = req.user.id;

    if (!month || !units_consumed) {
      return res.status(400).json({ error: 'Month and units consumed are required' });
    }

    // Get user's electricity provider
    const [userRows] = await db.query('SELECT electricity_provider FROM users WHERE id = ?', [userId]);
    
    if (!userRows || userRows.length === 0) {
      return res.status(404).json({ error: 'User not found. Please log in again.' });
    }
    
    const provider = userRows[0].electricity_provider;

    // Calculate bill with detailed breakdown
    const billDetails = await calculateElectricityBillDetailed(units_consumed, provider);

    // Insert or update consumption
    await db.query(
      `INSERT INTO electricity_consumption (user_id, month, units_consumed, bill_amount)
       VALUES (?, ?, ?, ?)
       ON DUPLICATE KEY UPDATE units_consumed = VALUES(units_consumed), bill_amount = VALUES(bill_amount)`,
      [userId, month, units_consumed, billDetails.totalWithTax]
    );

    // Calculate efficiency score
    await calculateUserEfficiency(userId, month);

    res.json({
      message: 'Electricity consumption recorded successfully',
      data: {
        month,
        units_consumed,
        provider,
        importCharge: billDetails.importCharge,
        fixedCharge: billDetails.fixedCharge,
        totalCharge: billDetails.totalCharge,
        ssclTax: billDetails.ssclTax,
        totalWithTax: billDetails.totalWithTax,
        breakdown: billDetails.breakdown
      }
    });
  } catch (error) {
    console.error('Error adding electricity consumption:', error);
    res.status(500).json({ error: 'Failed to record consumption' });
  }
});

// Add water consumption
router.post('/water', authenticateToken, async (req, res) => {
  try {
    const { month, cubic_meters_consumed } = req.body;
    const userId = req.user.id;

    if (!month || !cubic_meters_consumed) {
      return res.status(400).json({ error: 'Month and cubic meters consumed are required' });
    }

    // Calculate bill
    const billAmount = await calculateWaterBill(cubic_meters_consumed);

    // Insert or update consumption
    await db.query(
      `INSERT INTO water_consumption (user_id, month, cubic_meters_consumed, bill_amount)
       VALUES (?, ?, ?, ?)
       ON DUPLICATE KEY UPDATE cubic_meters_consumed = VALUES(cubic_meters_consumed), bill_amount = VALUES(bill_amount)`,
      [userId, month, cubic_meters_consumed, billAmount]
    );

    // Calculate efficiency score
    await calculateUserEfficiency(userId, month);

    // Get tariff breakdown
    const breakdown = await getTariffBreakdown(cubic_meters_consumed, 'NWSDB', 'water');

    res.json({
      message: 'Water consumption recorded successfully',
      data: {
        month,
        cubic_meters_consumed,
        bill_amount: billAmount,
        breakdown
      }
    });
  } catch (error) {
    console.error('Error adding water consumption:', error);
    res.status(500).json({ error: 'Failed to record consumption' });
  }
});

// Get consumption history
router.get('/history', authenticateToken, async (req, res) => {
  try {
    const userId = req.user.id;
    const { type, limit = 12 } = req.query;

    let electricityData = [];
    let waterData = [];

    if (!type || type === 'electricity') {
      const [elecRows] = await db.query(
        `SELECT month, units_consumed, bill_amount 
         FROM electricity_consumption 
         WHERE user_id = ? 
         ORDER BY month DESC 
         LIMIT ?`,
        [userId, parseInt(limit)]
      );
      electricityData = elecRows.reverse();
    }

    if (!type || type === 'water') {
      const [waterRows] = await db.query(
        `SELECT month, cubic_meters_consumed, bill_amount 
         FROM water_consumption 
         WHERE user_id = ? 
         ORDER BY month DESC 
         LIMIT ?`,
        [userId, parseInt(limit)]
      );
      waterData = waterRows.reverse();
    }

    res.json({
      electricity: electricityData,
      water: waterData
    });
  } catch (error) {
    console.error('Error fetching consumption history:', error);
    res.status(500).json({ error: 'Failed to fetch history' });
  }
});

// Get consumption summary
router.get('/summary', authenticateToken, async (req, res) => {
  try {
    const userId = req.user.id;

    // Get latest electricity consumption
    const [elecRows] = await db.query(
      `SELECT month, units_consumed, bill_amount 
       FROM electricity_consumption 
       WHERE user_id = ? 
       ORDER BY month DESC 
       LIMIT 1`,
      [userId]
    );

    // Get latest water consumption
    const [waterRows] = await db.query(
      `SELECT month, cubic_meters_consumed, bill_amount 
       FROM water_consumption 
       WHERE user_id = ? 
       ORDER BY month DESC 
       LIMIT 1`,
      [userId]
    );

    // Get efficiency score
    const [scoreRows] = await db.query(
      `SELECT electricity_score, water_score, overall_score, month 
       FROM efficiency_scores 
       WHERE user_id = ? 
       ORDER BY month DESC 
       LIMIT 1`,
      [userId]
    );

    // Calculate totals for last 6 months
    const [elecTotal] = await db.query(
      `SELECT SUM(bill_amount) as total 
       FROM electricity_consumption 
       WHERE user_id = ? AND month >= DATE_SUB(CURDATE(), INTERVAL 6 MONTH)`,
      [userId]
    );

    const [waterTotal] = await db.query(
      `SELECT SUM(bill_amount) as total 
       FROM water_consumption 
       WHERE user_id = ? AND month >= DATE_SUB(CURDATE(), INTERVAL 6 MONTH)`,
      [userId]
    );

    res.json({
      current: {
        electricity: elecRows[0] || null,
        water: waterRows[0] || null
      },
      efficiency: scoreRows[0] || null,
      sixMonthTotal: {
        electricity: elecTotal[0].total || 0,
        water: waterTotal[0].total || 0,
        combined: (elecTotal[0].total || 0) + (waterTotal[0].total || 0)
      }
    });
  } catch (error) {
    console.error('Error fetching consumption summary:', error);
    res.status(500).json({ error: 'Failed to fetch summary' });
  }
});

// Delete electricity consumption entry
router.delete('/electricity/:month', authenticateToken, async (req, res) => {
  try {
    const userId = req.user.id;
    const { month } = req.params;

    const [result] = await db.query(
      'DELETE FROM electricity_consumption WHERE user_id = ? AND month = ?',
      [userId, month]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ error: 'Consumption record not found' });
    }

    res.json({ message: 'Electricity consumption deleted successfully' });
  } catch (error) {
    console.error('Error deleting electricity consumption:', error);
    res.status(500).json({ error: 'Failed to delete consumption' });
  }
});

// Delete water consumption entry
router.delete('/water/:month', authenticateToken, async (req, res) => {
  try {
    const userId = req.user.id;
    const { month } = req.params;

    const [result] = await db.query(
      'DELETE FROM water_consumption WHERE user_id = ? AND month = ?',
      [userId, month]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ error: 'Consumption record not found' });
    }

    res.json({ message: 'Water consumption deleted successfully' });
  } catch (error) {
    console.error('Error deleting water consumption:', error);
    res.status(500).json({ error: 'Failed to delete consumption' });
  }
});

// Delete all consumption data for user
router.delete('/all', authenticateToken, async (req, res) => {
  try {
    const userId = req.user.id;

    await db.query('DELETE FROM electricity_consumption WHERE user_id = ?', [userId]);
    await db.query('DELETE FROM water_consumption WHERE user_id = ?', [userId]);
    await db.query('DELETE FROM efficiency_scores WHERE user_id = ?', [userId]);

    res.json({ message: 'All consumption data deleted successfully' });
  } catch (error) {
    console.error('Error deleting all consumption data:', error);
    res.status(500).json({ error: 'Failed to delete data' });
  }
});

module.exports = router;
