const { DecisionStatus } = require('../config/enums');
const constants = require('../config/constants');
const ScoreCalculatorService = require('./ScoreCalculatorService');
const RiskAnalysisService = require('./RiskAnalysisService');
const { ExplanationService } = require('./ExplanationService');

class RuleEngineService {
  static async evaluate(data, applicationId) {
    const traceLogs = [];
    const dti = (data.monthlyExpense / data.monthlyIncome) * 100;

    // Hard Reject Rules
    let rejected = false;
    let reasons = [];

    // Rule: Min Income
    if (data.monthlyIncome < constants.MIN_INCOME) {
      rejected = true;
      traceLogs.push({ rule: 'MIN_INCOME_CHECK', status: 'FAILED', message: `Income ${data.monthlyIncome} below ${constants.MIN_INCOME}` });
    } else {
      traceLogs.push({ rule: 'MIN_INCOME_CHECK', status: 'PASSED', message: `Income ${data.monthlyIncome} meets threshold` });
    }

    // Rule: Defaults
    if (data.defaults > constants.MAX_DEFAULTS) {
      rejected = true;
      traceLogs.push({ rule: 'MAX_DEFAULTS_CHECK', status: 'FAILED', message: `Defaults ${data.defaults} above ${constants.MAX_DEFAULTS}` });
    } else {
      traceLogs.push({ rule: 'MAX_DEFAULTS_CHECK', status: 'PASSED', message: `Defaults ${data.defaults} within limit` });
    }

    // Rule: Credit History
    if (data.creditHistoryMonths < constants.MIN_CREDIT_HISTORY) {
      rejected = true;
      traceLogs.push({ rule: 'MIN_CREDIT_HISTORY_CHECK', status: 'FAILED', message: `Credit history ${data.creditHistoryMonths} below ${constants.MIN_CREDIT_HISTORY}` });
    } else {
      traceLogs.push({ rule: 'MIN_CREDIT_HISTORY_CHECK', status: 'PASSED', message: `Credit history meets threshold` });
    }

    // Rule: Affordability Check (EMI vs Disposable Income)
    const disposableIncome = data.monthlyIncome - data.monthlyExpense;
    // Calculate simple EMI without interest for POC, using actual tenure
    const estimatedEMI = data.requestedLoanAmount / data.loanTenureMonths; 
    if (estimatedEMI > disposableIncome) {
      rejected = true;
      traceLogs.push({ rule: 'AFFORDABILITY_CHECK', status: 'FAILED', message: `Estimated EMI ${estimatedEMI.toFixed(2)} exceeds disposable income ${disposableIncome.toFixed(2)}` });
    } else {
      traceLogs.push({ rule: 'AFFORDABILITY_CHECK', status: 'PASSED', message: `Applicant can afford estimated EMI of ${estimatedEMI.toFixed(2)}` });
    }

    let score = null;
    let recommendation = null;
    let riskLevel = null;

    if (rejected) {
      recommendation = 'REJECT';
      score = constants.SCORE_MIN; // Floor score
      riskLevel = RiskAnalysisService.analyzeRisk(dti, score);
    } else {
      score = ScoreCalculatorService.calculateScore(data);
      riskLevel = RiskAnalysisService.analyzeRisk(dti, score);

      if (score >= 750) {
        recommendation = 'APPROVE';
      } else if (score >= 600) {
        recommendation = 'REVIEW';
      } else {
        recommendation = 'REJECT';
      }
    }

    // ExplanationService expects decision (APPROVE/REVIEW/REJECT) but uses it to pick from message arrays
    // We map recommendation to the internal decision format used by ExplanationService
    const internalDecision = recommendation === 'APPROVE' ? 'APPROVED' : recommendation === 'REJECT' ? 'REJECTED' : 'REVIEW';
    reasons = ExplanationService.generateReasons(data, dti, score, internalDecision);

    if (applicationId) {
      await ExplanationService.recordTrace(applicationId, traceLogs);
    }

    return {
      score,
      recommendation,
      riskLevel,
      dti: parseFloat(dti.toFixed(2)),
      reasons
    };
  }
}

module.exports = RuleEngineService;
