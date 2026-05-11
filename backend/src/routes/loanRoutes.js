const express = require('express');
const { body } = require('express-validator');
const { applyForLoan, getMyApplications, getLoanById } = require('../controllers/loanController');
const { authMiddleware, roleMiddleware } = require('../middlewares/authMiddleware');

const router = express.Router();

// Validation middleware
const validateApplication = [
  body('applicantName').isString().trim().notEmpty().withMessage('Applicant name is required'),
  body('applicantEmail').isEmail().normalizeEmail().withMessage('Valid email is required'),
  body('requestedLoanAmount').isFloat({ min: 1 }).withMessage('Requested loan amount must be positive'),
  body('loanTenureMonths').isInt({ min: 1, max: 120 }).withMessage('Loan tenure must be between 1 and 120 months'),
  body('monthlyIncome').isFloat({ min: 0 }).withMessage('Monthly income must be a positive number'),
  body('monthlyExpense').isFloat({ min: 0 }).withMessage('Monthly expense must be a positive number'),
  body('existingLoans').isInt({ min: 0 }).withMessage('Existing loans must be a non-negative integer'),
  body('creditHistoryMonths').isInt({ min: 0 }).withMessage('Credit history months must be a non-negative integer'),
  body('defaults').isInt({ min: 0 }).withMessage('Defaults must be a non-negative integer'),
];

// USER routes
router.post('/apply', authMiddleware, roleMiddleware(['USER']), validateApplication, applyForLoan);
router.get('/my-applications', authMiddleware, roleMiddleware(['USER']), getMyApplications);
router.get('/:id', authMiddleware, roleMiddleware(['USER', 'ADMIN']), getLoanById);

module.exports = router;
