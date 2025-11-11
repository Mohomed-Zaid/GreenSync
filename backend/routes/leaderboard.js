const express = require('express');
const router = express.Router();
const authenticateToken = require('../middleware/auth');
const { getDistrictLeaderboard, getNationalLeaderboard } = require('../utils/efficiencyScorer');
const db = require('../config/database');

// Get district leaderboard
router.get('/district/:district', authenticateToken, async (req, res) => {
  try {
    const { district } = req.params;
    const limit = parseInt(req.query.limit) || 10;

    const leaderboard = await getDistrictLeaderboard(district, limit);

    // Get user's rank in district
    const userId = req.user.id;
    const [userRankRows] = await db.query(
      `SELECT COUNT(*) + 1 as user_rank
       FROM efficiency_scores e1
       JOIN users u1 ON e1.user_id = u1.id
       WHERE u1.district = ? 
       AND e1.overall_score > (
         SELECT e2.overall_score 
         FROM efficiency_scores e2 
         WHERE e2.user_id = ? 
         ORDER BY e2.month DESC 
         LIMIT 1
       )
       AND e1.month = (
         SELECT MAX(month) FROM efficiency_scores WHERE user_id = u1.id
       )`,
      [district, userId]
    );

    res.json({
      district,
      leaderboard,
      userRank: userRankRows[0]?.user_rank || null
    });
  } catch (error) {
    console.error('Error fetching district leaderboard:', error);
    res.status(500).json({ error: 'Failed to fetch leaderboard' });
  }
});

// Get national leaderboard
router.get('/national', authenticateToken, async (req, res) => {
  try {
    const limit = parseInt(req.query.limit) || 20;
    const leaderboard = await getNationalLeaderboard(limit);

    // Get user's national rank
    const userId = req.user.id;
    const [userRankRows] = await db.query(
      `SELECT COUNT(*) + 1 as user_rank
       FROM efficiency_scores e1
       WHERE e1.overall_score > (
         SELECT e2.overall_score 
         FROM efficiency_scores e2 
         WHERE e2.user_id = ? 
         ORDER BY e2.month DESC 
         LIMIT 1
       )
       AND e1.month = (
         SELECT MAX(month) FROM efficiency_scores WHERE user_id = e1.user_id
       )`,
      [userId]
    );

    res.json({
      leaderboard,
      userRank: userRankRows[0]?.user_rank || null
    });
  } catch (error) {
    console.error('Error fetching national leaderboard:', error);
    res.status(500).json({ error: 'Failed to fetch leaderboard' });
  }
});

// Get user's efficiency score
router.get('/my-score', authenticateToken, async (req, res) => {
  try {
    const userId = req.user.id;

    const [scoreRows] = await db.query(
      `SELECT 
        e.electricity_score,
        e.water_score,
        e.overall_score,
        e.month,
        u.district
       FROM efficiency_scores e
       JOIN users u ON e.user_id = u.id
       WHERE e.user_id = ?
       ORDER BY e.month DESC
       LIMIT 6`,
      [userId]
    );

    res.json({
      scores: scoreRows.reverse(),
      latest: scoreRows[0] || null
    });
  } catch (error) {
    console.error('Error fetching user score:', error);
    res.status(500).json({ error: 'Failed to fetch score' });
  }
});

module.exports = router;
