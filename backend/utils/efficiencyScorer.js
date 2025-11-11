// Efficiency Scoring System
const db = require('../config/database');

/**
 * Calculate efficiency score based on consumption per household member
 * Score: 0-100 (higher is better)
 */
function calculateEfficiencyScore(consumption, householdSize, type = 'electricity') {
  const perCapitaConsumption = consumption / householdSize;
  
  let benchmarks;
  if (type === 'electricity') {
    // Electricity benchmarks (units per person per month)
    benchmarks = {
      excellent: 30,
      good: 50,
      average: 80,
      poor: 120
    };
  } else {
    // Water benchmarks (cubic meters per person per month)
    benchmarks = {
      excellent: 5,
      good: 8,
      average: 12,
      poor: 18
    };
  }

  let score;
  if (perCapitaConsumption <= benchmarks.excellent) {
    score = 100;
  } else if (perCapitaConsumption <= benchmarks.good) {
    score = 85 - ((perCapitaConsumption - benchmarks.excellent) / (benchmarks.good - benchmarks.excellent)) * 15;
  } else if (perCapitaConsumption <= benchmarks.average) {
    score = 70 - ((perCapitaConsumption - benchmarks.good) / (benchmarks.average - benchmarks.good)) * 15;
  } else if (perCapitaConsumption <= benchmarks.poor) {
    score = 50 - ((perCapitaConsumption - benchmarks.average) / (benchmarks.poor - benchmarks.average)) * 20;
  } else {
    score = Math.max(0, 30 - ((perCapitaConsumption - benchmarks.poor) / benchmarks.poor) * 30);
  }

  return Math.round(score);
}

/**
 * Calculate and store efficiency scores for a user
 */
async function calculateUserEfficiency(userId, month) {
  try {
    // Get user info
    const [userRows] = await db.query(
      'SELECT household_size FROM users WHERE id = ?',
      [userId]
    );

    if (userRows.length === 0) {
      throw new Error('User not found');
    }

    const householdSize = userRows[0].household_size;

    // Get electricity consumption
    const [electricityRows] = await db.query(
      'SELECT units_consumed FROM electricity_consumption WHERE user_id = ? AND month = ?',
      [userId, month]
    );

    // Get water consumption
    const [waterRows] = await db.query(
      'SELECT cubic_meters_consumed FROM water_consumption WHERE user_id = ? AND month = ?',
      [userId, month]
    );

    let electricityScore = 0;
    let waterScore = 0;

    if (electricityRows.length > 0) {
      electricityScore = calculateEfficiencyScore(
        electricityRows[0].units_consumed,
        householdSize,
        'electricity'
      );
    }

    if (waterRows.length > 0) {
      waterScore = calculateEfficiencyScore(
        waterRows[0].cubic_meters_consumed,
        householdSize,
        'water'
      );
    }

    const overallScore = Math.round((electricityScore + waterScore) / 2);

    // Store or update efficiency score
    await db.query(
      `INSERT INTO efficiency_scores (user_id, month, electricity_score, water_score, overall_score)
       VALUES (?, ?, ?, ?, ?)
       ON DUPLICATE KEY UPDATE 
       electricity_score = VALUES(electricity_score),
       water_score = VALUES(water_score),
       overall_score = VALUES(overall_score)`,
      [userId, month, electricityScore, waterScore, overallScore]
    );

    return {
      electricityScore,
      waterScore,
      overallScore,
      rating: getRating(overallScore)
    };
  } catch (error) {
    console.error('Error calculating user efficiency:', error);
    throw error;
  }
}

/**
 * Get rating label based on score
 */
function getRating(score) {
  if (score >= 85) return 'Excellent';
  if (score >= 70) return 'Good';
  if (score >= 50) return 'Average';
  if (score >= 30) return 'Below Average';
  return 'Poor';
}

/**
 * Get district leaderboard
 */
async function getDistrictLeaderboard(district, limit = 10) {
  try {
    const [rows] = await db.query(
      `SELECT 
        u.name,
        u.district,
        e.overall_score,
        e.month
       FROM efficiency_scores e
       JOIN users u ON e.user_id = u.id
       WHERE u.district = ? AND e.month = (
         SELECT MAX(month) FROM efficiency_scores WHERE user_id = u.id
       )
       ORDER BY e.overall_score DESC
       LIMIT ?`,
      [district, limit]
    );

    return rows.map((row, index) => ({
      rank: index + 1,
      name: row.name,
      district: row.district,
      score: row.overall_score,
      rating: getRating(row.overall_score),
      month: row.month
    }));
  } catch (error) {
    console.error('Error getting district leaderboard:', error);
    throw error;
  }
}

/**
 * Get national leaderboard
 */
async function getNationalLeaderboard(limit = 20) {
  try {
    const [rows] = await db.query(
      `SELECT 
        u.name,
        u.district,
        e.overall_score,
        e.month
       FROM efficiency_scores e
       JOIN users u ON e.user_id = u.id
       WHERE e.month = (
         SELECT MAX(month) FROM efficiency_scores WHERE user_id = u.id
       )
       ORDER BY e.overall_score DESC
       LIMIT ?`,
      [limit]
    );

    return rows.map((row, index) => ({
      rank: index + 1,
      name: row.name,
      district: row.district,
      score: row.overall_score,
      rating: getRating(row.overall_score),
      month: row.month
    }));
  } catch (error) {
    console.error('Error getting national leaderboard:', error);
    throw error;
  }
}

module.exports = {
  calculateUserEfficiency,
  getDistrictLeaderboard,
  getNationalLeaderboard,
  getRating
};
