const { AuditLog } = require('../models');

// ===============================
// APPROVED EXPLANATION STATEMENTS
// ===============================
const APPROVED_MESSAGES = [
  "Loan application approved based on strong financial indicators.",
  "Applicant satisfies all primary lending criteria.",
  "Stable income and healthy repayment capacity detected.",
  "Debt-to-income ratio is within acceptable limits.",
  "Credit history demonstrates responsible financial behavior.",
  "No significant repayment defaults found.",
  "Existing liabilities are within manageable range.",
  "Financial profile indicates low lending risk.",
  "Applicant shows strong affordability for micro-credit approval.",
  "Credit score falls within the approved lending threshold.",
  "Consistent financial stability supports loan approval.",
  "Good repayment capability identified from financial analysis.",
  "Applicant qualifies for instant micro-credit approval.",
  "Risk assessment indicates favorable lending conditions.",
  "Income and expense balance supports loan eligibility.",
  "Applicant demonstrates reliable creditworthiness.",
  "Positive financial indicators resulted in approval.",
  "Loan eligibility confirmed after rule evaluation.",
  "Financial obligations are proportionate to income.",
  "Application successfully passed all critical checks."
];

// ===============================
// REVIEW EXPLANATION STATEMENTS
// ===============================
const REVIEW_MESSAGES = [
  "Application requires manual financial review.",
  "Moderate risk indicators detected during evaluation.",
  "Credit score falls within the review threshold range.",
  "Financial profile requires additional verification.",
  "Some lending conditions require closer assessment.",
  "Debt-to-income ratio suggests cautious evaluation.",
  "Applicant demonstrates moderate repayment capability.",
  "Application does not qualify for instant approval.",
  "Certain financial indicators require manual validation.",
  "Loan application flagged for secondary review process.",
  "Existing liabilities require additional assessment.",
  "Credit profile indicates balanced but cautious eligibility.",
  "Risk analysis suggests moderate lending uncertainty.",
  "Additional underwriting checks are recommended.",
  "Applicant partially satisfies lending requirements.",
  "Financial behavior requires further verification.",
  "Credit history is acceptable but requires review.",
  "Manual approval is recommended before loan disbursement.",
  "Application falls into medium-risk lending category.",
  "Further financial analysis is advised for this application."
];

// ===============================
// REJECTED EXPLANATION STATEMENTS
// ===============================
const REJECTED_MESSAGES = [
  "Loan application rejected due to high financial risk.",
  "Monthly income is below the minimum eligibility threshold.",
  "Debt-to-income ratio exceeds acceptable lending limits.",
  "Applicant has insufficient repayment capacity.",
  "Credit history duration is below required minimum criteria.",
  "Multiple repayment defaults were detected.",
  "Financial profile indicates elevated lending risk.",
  "Application failed one or more critical validation checks.",
  "Existing liabilities exceed acceptable lending capacity.",
  "Credit score falls below the approval threshold.",
  "High financial obligations increase repayment uncertainty.",
  "Applicant does not meet minimum underwriting standards.",
  "Loan eligibility criteria were not satisfied.",
  "Risk assessment indicates high probability of repayment issues.",
  "Insufficient financial stability detected.",
  "Credit behavior does not support loan approval.",
  "Application rejected based on rule-engine evaluation.",
  "Applicant exceeds multiple high-risk thresholds.",
  "Current financial condition does not support loan approval.",
  "Loan request declined due to unfavorable credit indicators."
];

class ExplanationService {
  static generateReasons(data, dti, score, decision) {
    const reasons = [];

    if (decision === 'APPROVED') {
      reasons.push(APPROVED_MESSAGES[0]); // General
      if (data.monthlyIncome > 50000) reasons.push(APPROVED_MESSAGES[2]); // Stable income
      if (dti < 20) reasons.push(APPROVED_MESSAGES[3]); // DTI within limits
      if (data.creditHistoryMonths > 24) reasons.push(APPROVED_MESSAGES[4]); // Credit history
      if (data.defaults === 0) reasons.push(APPROVED_MESSAGES[5]); // No defaults
      if (data.existingLoans <= 2) reasons.push(APPROVED_MESSAGES[6]); // Liabilities
    } else if (decision === 'REVIEW') {
      reasons.push(REVIEW_MESSAGES[0]); // General
      reasons.push(REVIEW_MESSAGES[2]); // Score in review threshold
      if (dti >= 20 && dti <= 45) reasons.push(REVIEW_MESSAGES[5]); // Cautious DTI
      if (data.existingLoans > 2) reasons.push(REVIEW_MESSAGES[10]); // Existing liabilities
      if (data.defaults > 0) reasons.push(REVIEW_MESSAGES[15]); // Behavior needs verification
      if (data.monthlyIncome < 50000) reasons.push(REVIEW_MESSAGES[4]); // Closer assessment
    } else if (decision === 'REJECTED') {
      reasons.push(REJECTED_MESSAGES[0]); // General
      if (data.monthlyIncome < 15000) reasons.push(REJECTED_MESSAGES[1]); // Income below threshold
      if (dti > 45) reasons.push(REJECTED_MESSAGES[2]); // DTI exceeds limit
      if (data.creditHistoryMonths < 6) reasons.push(REJECTED_MESSAGES[4]); // Credit history below min
      if (data.defaults > 1) reasons.push(REJECTED_MESSAGES[5]); // Multiple defaults
      if (score < 650) reasons.push(REJECTED_MESSAGES[9]); // Score below approval threshold
      if (data.existingLoans > 4) reasons.push(REJECTED_MESSAGES[8]); // Liabilities exceed capacity
      if ((data.requestedLoanAmount / data.loanTenureMonths) > (data.monthlyIncome - data.monthlyExpense)) reasons.push(REJECTED_MESSAGES[3]); // Insufficient capacity
    }

    if (reasons.length === 1) {
       // Push generic if no specific condition hit
       if (decision === 'APPROVED') reasons.push(APPROVED_MESSAGES[1]);
       if (decision === 'REVIEW') reasons.push(REVIEW_MESSAGES[1]);
       if (decision === 'REJECTED') reasons.push(REJECTED_MESSAGES[7]);
    }

    return reasons;
  }

  static async recordTrace(applicationId, traceLogs) {
    // Bulk create audit logs
    const logs = traceLogs.map(log => ({
      applicationId,
      ruleApplied: log.rule,
      result: log.status,
      message: log.message
    }));

    await AuditLog.bulkCreate(logs);
  }
}

module.exports = {
  ExplanationService,
  APPROVED_MESSAGES,
  REVIEW_MESSAGES,
  REJECTED_MESSAGES
};
