// Tariff Calculator for CEB, LECO, and NWSDB
const db = require('../config/database');

/**
 * Calculate electricity bill based on provider (CEB or LECO)
 */
async function calculateElectricityBill(units, provider = 'CEB') {
  try {
    const tableName = provider === 'LECO' ? 'leco_tariff' : 'ceb_tariff';
    const [tariffs] = await db.query(
      `SELECT * FROM ${tableName} WHERE category = 'Domestic' ORDER BY min_units ASC`
    );

    let totalBill = 0;
    let remainingUnits = units;
    let fixedChargeAdded = false;

    for (const tariff of tariffs) {
      if (remainingUnits <= 0) break;

      const minUnits = tariff.min_units;
      const maxUnits = tariff.max_units || Infinity;
      const unitsInBracket = maxUnits - minUnits + 1;
      const unitsToCharge = Math.min(remainingUnits, unitsInBracket);

      totalBill += unitsToCharge * tariff.rate_per_unit;
      remainingUnits -= unitsToCharge;

      // Add fixed charge only once (from first bracket)
      if (!fixedChargeAdded && tariff.fixed_charge > 0) {
        totalBill += tariff.fixed_charge;
        fixedChargeAdded = true;
      }
    }

    // Add SSCL Tax (2.565% on total bill)
    const sscl_tax = totalBill * 0.02565;
    totalBill += sscl_tax;

    return parseFloat(totalBill.toFixed(2));
  } catch (error) {
    console.error('Error calculating electricity bill:', error);
    throw error;
  }
}

/**
 * Calculate electricity bill with detailed breakdown
 */
async function calculateElectricityBillDetailed(units, provider = 'CEB') {
  try {
    const tableName = provider === 'LECO' ? 'leco_tariff' : 'ceb_tariff';
    const [tariffs] = await db.query(
      `SELECT * FROM ${tableName} WHERE category = 'Domestic' ORDER BY min_units ASC`
    );

    let importCharge = 0;
    let fixedCharge = 0;
    let remainingUnits = parseFloat(units);
    const breakdown = [];

    for (const tariff of tariffs) {
      if (remainingUnits <= 0) break;

      const minUnits = parseInt(tariff.min_units);
      const maxUnits = tariff.max_units ? parseInt(tariff.max_units) : Infinity;
      const unitsInBracket = maxUnits - minUnits + 1;
      const unitsToCharge = Math.min(remainingUnits, unitsInBracket);
      const ratePerUnit = parseFloat(tariff.rate_per_unit);
      const charge = unitsToCharge * ratePerUnit;

      importCharge += charge;
      remainingUnits -= unitsToCharge;

      breakdown.push({
        range: `${minUnits}-${maxUnits === Infinity ? '+' : maxUnits}`,
        units: unitsToCharge,
        rate: ratePerUnit,
        charge: parseFloat(charge.toFixed(2))
      });

      // Add fixed charge only once (from first bracket)
      if (fixedCharge === 0 && tariff.fixed_charge > 0) {
        fixedCharge = parseFloat(tariff.fixed_charge);
      }
    }

    const totalCharge = importCharge + fixedCharge;
    const ssclTax = totalCharge * 0.02565;
    const totalWithTax = totalCharge + ssclTax;

    return {
      importCharge: parseFloat(importCharge.toFixed(2)),
      fixedCharge: parseFloat(fixedCharge.toFixed(2)),
      totalCharge: parseFloat(totalCharge.toFixed(2)),
      ssclTax: parseFloat(ssclTax.toFixed(2)),
      totalWithTax: parseFloat(totalWithTax.toFixed(2)),
      breakdown
    };
  } catch (error) {
    console.error('Error calculating detailed electricity bill:', error);
    throw error;
  }
}

/**
 * Calculate water bill based on NWSDB tariffs
 */
async function calculateWaterBill(cubicMeters) {
  try {
    const [tariffs] = await db.query(
      `SELECT * FROM nwsdb_tariff WHERE category = 'Domestic' ORDER BY min_cubic_meters ASC`
    );

    let totalBill = 0;
    let remainingCubicMeters = cubicMeters;
    let fixedChargeAdded = false;

    for (const tariff of tariffs) {
      if (remainingCubicMeters <= 0) break;

      const minCubic = tariff.min_cubic_meters;
      const maxCubic = tariff.max_cubic_meters || Infinity;
      const cubicInBracket = maxCubic - minCubic + 1;
      const cubicToCharge = Math.min(remainingCubicMeters, cubicInBracket);

      totalBill += cubicToCharge * tariff.rate_per_cubic_meter;
      remainingCubicMeters -= cubicToCharge;

      // Add fixed charge only once
      if (!fixedChargeAdded && tariff.fixed_charge > 0) {
        totalBill += tariff.fixed_charge;
        fixedChargeAdded = true;
      }
    }

    return parseFloat(totalBill.toFixed(2));
  } catch (error) {
    console.error('Error calculating water bill:', error);
    throw error;
  }
}

/**
 * Get tariff breakdown for display
 */
async function getTariffBreakdown(units, provider = 'CEB', type = 'electricity') {
  try {
    let tableName, column;
    
    if (type === 'electricity') {
      tableName = provider === 'LECO' ? 'leco_tariff' : 'ceb_tariff';
      column = 'units';
    } else {
      tableName = 'nwsdb_tariff';
      column = 'cubic_meters';
    }

    const [tariffs] = await db.query(
      `SELECT * FROM ${tableName} WHERE category = 'Domestic' ORDER BY min_${column === 'units' ? 'units' : 'cubic_meters'} ASC`
    );

    const breakdown = [];
    let remainingUnits = units;

    for (const tariff of tariffs) {
      if (remainingUnits <= 0) break;

      const minUnits = type === 'electricity' ? tariff.min_units : tariff.min_cubic_meters;
      const maxUnits = type === 'electricity' ? 
        (tariff.max_units || Infinity) : 
        (tariff.max_cubic_meters || Infinity);
      
      const unitsInBracket = maxUnits === Infinity ? remainingUnits : Math.min(remainingUnits, maxUnits - minUnits + 1);
      const rate = type === 'electricity' ? tariff.rate_per_unit : tariff.rate_per_cubic_meter;
      const cost = unitsInBracket * rate;

      breakdown.push({
        range: `${minUnits}-${maxUnits === Infinity ? '+' : maxUnits}`,
        units: unitsInBracket,
        rate: rate,
        cost: parseFloat(cost.toFixed(2))
      });

      remainingUnits -= unitsInBracket;
    }

    return breakdown;
  } catch (error) {
    console.error('Error getting tariff breakdown:', error);
    throw error;
  }
}

module.exports = {
  calculateElectricityBill,
  calculateElectricityBillDetailed,
  calculateWaterBill,
  getTariffBreakdown
};
