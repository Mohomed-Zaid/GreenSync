// Sustainability Tips and Recommendations Engine

/**
 * Generate personalized tips based on consumption patterns
 */
function generateTips(electricityData, waterData, trend) {
  const tips = [];

  // Electricity tips
  if (electricityData && electricityData.units_consumed > 0) {
    const units = electricityData.units_consumed;
    
    if (units > 180) {
      tips.push({
        category: 'electricity',
        priority: 'high',
        title: 'High Electricity Usage Detected',
        description: 'Your consumption exceeds 180 units. Consider these energy-saving measures:',
        actions: [
          'Replace incandescent bulbs with LED lights (saves 75% energy)',
          'Use air conditioning only when necessary and set to 24-26°C',
          'Unplug devices when not in use to avoid phantom power drain',
          'Service your refrigerator and ensure door seals are tight'
        ],
        potentialSavings: 'Up to LKR 2,000-3,000 per month'
      });
    } else if (units > 120) {
      tips.push({
        category: 'electricity',
        priority: 'medium',
        title: 'Moderate Electricity Usage',
        description: 'You can still reduce your bill with these simple steps:',
        actions: [
          'Use natural lighting during daytime',
          'Iron clothes in batches to save energy',
          'Switch off fans and lights when leaving rooms',
          'Use energy-efficient appliances (look for energy star ratings)'
        ],
        potentialSavings: 'Up to LKR 1,000-1,500 per month'
      });
    }

    if (trend === 'increasing') {
      tips.push({
        category: 'electricity',
        priority: 'medium',
        title: 'Rising Consumption Trend',
        description: 'Your electricity usage is increasing. Take action now:',
        actions: [
          'Check for faulty appliances that may be consuming excess power',
          'Monitor your daily usage patterns',
          'Consider installing a solar water heater',
          'Use timer switches for outdoor lighting'
        ],
        potentialSavings: 'Prevent further increases'
      });
    }
  }

  // Water tips
  if (waterData && waterData.cubic_meters_consumed > 0) {
    const cubic = waterData.cubic_meters_consumed;
    
    if (cubic > 40) {
      tips.push({
        category: 'water',
        priority: 'high',
        title: 'High Water Consumption',
        description: 'Your water usage is above average. Try these conservation methods:',
        actions: [
          'Check for leaking taps and pipes (a dripping tap wastes 15L per day)',
          'Install low-flow showerheads and faucet aerators',
          'Collect and reuse water from washing vegetables for plants',
          'Take shorter showers (reduce by 2 minutes saves 20L)',
          'Run washing machines and dishwashers only with full loads'
        ],
        potentialSavings: 'Up to LKR 800-1,200 per month'
      });
    } else if (cubic > 30) {
      tips.push({
        category: 'water',
        priority: 'medium',
        title: 'Moderate Water Usage',
        description: 'Small changes can make a big difference:',
        actions: [
          'Turn off taps while brushing teeth or soaping dishes',
          'Use a bucket instead of a hose for washing vehicles',
          'Water plants early morning or evening to reduce evaporation',
          'Install dual-flush toilets or place a bottle in the cistern'
        ],
        potentialSavings: 'Up to LKR 400-600 per month'
      });
    }

    if (trend === 'increasing') {
      tips.push({
        category: 'water',
        priority: 'medium',
        title: 'Rising Water Usage',
        description: 'Your water consumption is trending upward:',
        actions: [
          'Inspect your property for hidden leaks',
          'Monitor your water meter regularly',
          'Educate household members about water conservation',
          'Consider installing a rainwater harvesting system'
        ],
        potentialSavings: 'Prevent further increases'
      });
    }
  }

  // General sustainability tips
  tips.push({
    category: 'general',
    priority: 'low',
    title: 'Sustainable Living Tips',
    description: 'Build long-term sustainable habits:',
    actions: [
      'Create a household energy and water usage chart',
      'Set monthly reduction goals with your family',
      'Invest in renewable energy (solar panels) for long-term savings',
      'Participate in community sustainability programs',
      'Share your conservation success with neighbors'
    ],
    potentialSavings: 'Long-term environmental and financial benefits'
  });

  return tips;
}

/**
 * Get seasonal tips for Sri Lanka
 */
function getSeasonalTips(month) {
  const monthNum = new Date(month).getMonth() + 1;
  
  // Monsoon season (May-September & November-February)
  if ((monthNum >= 5 && monthNum <= 9) || monthNum >= 11 || monthNum <= 2) {
    return {
      season: 'Monsoon',
      tips: [
        'Collect rainwater for gardening and cleaning',
        'Reduce water heater usage as ambient temperature is cooler',
        'Ensure proper drainage to avoid water damage',
        'Use natural ventilation instead of fans when possible'
      ]
    };
  } else {
    // Dry season (March-April, October)
    return {
      season: 'Dry Season',
      tips: [
        'Be extra mindful of water conservation',
        'Use stored rainwater from previous months',
        'Avoid watering plants during peak heat hours',
        'Use fans efficiently instead of AC when possible'
      ]
    };
  }
}

/**
 * Get appliance-specific tips
 */
function getApplianceTips() {
  return {
    refrigerator: [
      'Keep temperature at 3-4°C (not colder than necessary)',
      'Defrost regularly to maintain efficiency',
      'Keep refrigerator away from heat sources',
      'Don\'t overload - allow air circulation'
    ],
    airConditioner: [
      'Clean filters monthly for optimal performance',
      'Use timer function to avoid all-night operation',
      'Set temperature to 24-26°C for comfort and efficiency',
      'Close doors and windows when AC is running'
    ],
    washingMachine: [
      'Use cold water when possible (saves heating energy)',
      'Run full loads only',
      'Use eco mode if available',
      'Clean lint filters regularly'
    ],
    waterHeater: [
      'Lower temperature setting to 50-55°C',
      'Insulate hot water pipes',
      'Consider solar water heater installation',
      'Turn off when not needed for extended periods'
    ]
  };
}

module.exports = {
  generateTips,
  getSeasonalTips,
  getApplianceTips
};
