const express = require('express');
const router = express.Router();
const authenticateToken = require('../middleware/auth');
const { generateTips, getSeasonalTips, getApplianceTips } = require('../utils/sustainabilityTips');
const db = require('../config/database');

// Get personalized sustainability tips
router.get('/personalized', authenticateToken, async (req, res) => {
  try {
    const userId = req.user.id;

    // Get latest consumption data
    const [elecRows] = await db.query(
      `SELECT units_consumed, month 
       FROM electricity_consumption 
       WHERE user_id = ? 
       ORDER BY month DESC 
       LIMIT 2`,
      [userId]
    );

    const [waterRows] = await db.query(
      `SELECT cubic_meters_consumed, month 
       FROM water_consumption 
       WHERE user_id = ? 
       ORDER BY month DESC 
       LIMIT 2`,
      [userId]
    );

    // Determine trend
    let trend = 'stable';
    if (elecRows.length >= 2) {
      if (elecRows[0].units_consumed > elecRows[1].units_consumed * 1.1) {
        trend = 'increasing';
      } else if (elecRows[0].units_consumed < elecRows[1].units_consumed * 0.9) {
        trend = 'decreasing';
      }
    }

    const tips = generateTips(
      elecRows[0] || null,
      waterRows[0] || null,
      trend
    );

    // Get seasonal tips
    const currentMonth = new Date().toISOString().slice(0, 7) + '-01';
    const seasonalTips = getSeasonalTips(currentMonth);

    res.json({
      personalizedTips: tips,
      seasonalTips,
      trend
    });
  } catch (error) {
    console.error('Error generating tips:', error);
    res.status(500).json({ error: 'Failed to generate tips' });
  }
});

// Get appliance-specific tips
router.get('/appliances', authenticateToken, async (req, res) => {
  try {
    const applianceTips = getApplianceTips();
    res.json(applianceTips);
  } catch (error) {
    console.error('Error fetching appliance tips:', error);
    res.status(500).json({ error: 'Failed to fetch appliance tips' });
  }
});

module.exports = router;
