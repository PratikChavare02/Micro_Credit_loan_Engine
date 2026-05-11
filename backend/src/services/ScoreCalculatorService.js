const constants = require('../config/constants');

class ScoreCalculatorService {
  static calculateScore(data) {
    let score = 600; // Base score
    const dti = (data.monthlyExpense / data.monthlyIncome) * 100;

    // High Income
    if (data.monthlyIncome > 50000) score += 150;
    
    // Low Expense Ratio
    if (dti < 20) score += 100;
    
    // Long Credit History
    if (data.creditHistoryMonths > 24) score += 120;
    
    // No defaults
    if (data.defaults === 0) score += 150;
    
    // High existing loans
    if (data.existingLoans > 2) score -= 100;
    
    // High DTI
    if (dti > 45) score -= 150;

    // Clamp score
    return Math.min(Math.max(score, constants.SCORE_MIN), constants.SCORE_MAX);
  }
}

module.exports = ScoreCalculatorService;
