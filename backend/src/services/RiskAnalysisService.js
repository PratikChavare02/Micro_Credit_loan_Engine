const { RiskLevel } = require('../config/enums');

class RiskAnalysisService {
  static analyzeRisk(dti, score) {
    if (dti > 45 || score < 500) {
      return RiskLevel.HIGH;
    } else if (dti > 35 || score < 650) {
      return RiskLevel.MEDIUM;
    }
    return RiskLevel.LOW;
  }
}

module.exports = RiskAnalysisService;
