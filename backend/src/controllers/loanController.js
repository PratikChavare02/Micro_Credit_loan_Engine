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
    const userId = req.user.id; // From JWT

    // 1. Create Initial Application Record
    const application = await LoanApplication.create({
      userId,
      applicantName,
      applicantEmail,
      requestedLoanAmount,
      loanTenureMonths,
      monthlyIncome,
      monthlyExpense,
      existingLoans,
      creditHistoryMonths,
      defaultsCount: defaults,
      status: 'PENDING'
    });

    // 2. Evaluate rules (Engine gives recommendation)
    const result = await RuleEngineService.evaluate(req.body, application.id);

    // 3. Update application with engine results
    application.score = result.score;
    application.recommendation = result.recommendation;
    application.riskLevel = result.riskLevel;
    application.dti = result.dti;
    application.reasons = result.reasons;
    await application.save();

    res.status(201).json(responseWrapper.success('Loan application submitted successfully', {
      applicationId: application.id,
      status: application.status,
      recommendation: application.recommendation,
      score: application.score,
      dti: application.dti,
      riskLevel: application.riskLevel,
      reasons: application.reasons
    }));
  } catch (error) {
    next(error);
  }
};

const getMyApplications = async (req, res, next) => {
  try {
    const applications = await LoanApplication.findAll({
      where: { userId: req.user.id },
      order: [['createdAt', 'DESC']]
    });
    res.json(responseWrapper.success('Applications fetched successfully', applications));
  } catch (error) {
    next(error);
  }
};

const getLoanRequests = async (req, res, next) => {
  try {
    const { status } = req.query;
    const whereClause = status ? { status } : {};
    
    const applications = await LoanApplication.findAll({
      where: whereClause,
      order: [['createdAt', 'DESC']]
    });
    res.json(responseWrapper.success('Loan requests fetched successfully', applications));
  } catch (error) {
    next(error);
  }
};

const getLoanById = async (req, res, next) => {
  try {
    const application = await LoanApplication.findByPk(req.params.id);
    if (!application) {
      return res.status(404).json(responseWrapper.error('Application not found', 404));
    }
    
    // Authorization: User can only see their own, Admin can see all
    if (req.user.role !== 'ADMIN' && application.userId !== req.user.id) {
      return res.status(403).json(responseWrapper.error('Unauthorized', 403));
    }

    res.json(responseWrapper.success('Application details fetched', application));
  } catch (error) {
    next(error);
  }
};

const updateLoanStatus = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { status, adminDecision } = req.body;

    const application = await LoanApplication.findByPk(id);
    if (!application) {
      return res.status(404).json(responseWrapper.error('Application not found', 404));
    }

    if (status === 'REJECTED' && application.recommendation === 'APPROVE' && (!adminDecision || !adminDecision.trim())) {
      return res.status(400).json(responseWrapper.error('Admin comment is mandatory when overriding an APPROVED recommendation.', 400));
    }

    if (status === 'APPROVED' && application.recommendation !== 'APPROVE' && (!adminDecision || !adminDecision.trim())) {
      return res.status(400).json(responseWrapper.error('Admin comment is mandatory when overriding a REJECTED/REVIEW recommendation.', 400));
    }

    application.status = status; // APPROVED or REJECTED
    application.adminDecision = adminDecision || `Loan ${status} by admin`;
    await application.save();

    // Send status email update
    MailService.sendStatusEmail(application).catch(console.error);

    res.json(responseWrapper.success(`Loan application ${status} successfully`, application));
  } catch (error) {
    next(error);
  }
};

module.exports = { 
  applyForLoan, 
  getMyApplications, 
  getLoanRequests, 
  getLoanById, 
  updateLoanStatus 
};
