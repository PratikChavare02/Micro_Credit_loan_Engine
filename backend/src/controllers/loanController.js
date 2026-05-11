const { validationResult } = require('express-validator');
const { LoanApplication } = require('../models');
const RuleEngineService = require('../services/RuleEngineService');
const MailService = require('../services/MailService');
const responseWrapper = require('../utils/responseWrapper');

const applyForLoan = async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json(responseWrapper.error('Validation Error', 400, errors.array()));
    }

    const { applicantName, applicantEmail, requestedLoanAmount, loanTenureMonths, monthlyIncome, monthlyExpense, existingLoans, creditHistoryMonths, defaults } = req.body;

    // 1. Create Initial Application Record
    const application = await LoanApplication.create({
      applicantName,
      applicantEmail,
      requestedLoanAmount,
      loanTenureMonths,
      monthlyIncome,
      monthlyExpense,
      existingLoans,
      creditHistoryMonths,
      defaultsCount: defaults
    });

    // 2. Evaluate rules
    const result = await RuleEngineService.evaluate(req.body, application.id);

    // 3. Update application with results
    application.score = result.score;
    application.decision = result.decision;
    application.riskLevel = result.riskLevel;
    application.dti = result.dti;
    application.reasons = result.reasons;
    await application.save();

    // 4. Send Email Notification asynchronously
    MailService.sendStatusEmail(application).catch(console.error);

    res.status(200).json(responseWrapper.success('Loan evaluated successfully', {
      applicationId: application.id,
      ...result
    }));
  } catch (error) {
    next(error);
  }
};

const getLoanHistory = async (req, res, next) => {
  try {
    const { page = 1, limit = 10, decision, riskLevel } = req.query;
    
    const offset = (page - 1) * limit;
    
    const whereClause = {};
    if (decision) whereClause.decision = decision;
    if (riskLevel) whereClause.riskLevel = riskLevel;

    const { count, rows } = await LoanApplication.findAndCountAll({
      where: whereClause,
      limit: parseInt(limit),
      offset: parseInt(offset),
      order: [['createdAt', 'DESC']]
    });

    res.json(responseWrapper.success('Loan history fetched successfully', {
      totalItems: count,
      applications: rows,
      totalPages: Math.ceil(count / limit),
      currentPage: parseInt(page)
    }));
  } catch (error) {
    next(error);
  }
};

module.exports = { applyForLoan, getLoanHistory };
