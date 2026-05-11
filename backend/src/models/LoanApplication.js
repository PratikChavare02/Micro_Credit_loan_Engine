const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const LoanApplication = sequelize.define('LoanApplication', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  userId: {
    type: DataTypes.INTEGER,
    allowNull: false
  },
  applicantName: {
    type: DataTypes.STRING,
    allowNull: false
  },
  applicantEmail: {
    type: DataTypes.STRING,
    allowNull: false
  },
  requestedLoanAmount: {
    type: DataTypes.FLOAT,
    allowNull: false
  },
  loanTenureMonths: {
    type: DataTypes.INTEGER,
    allowNull: false
  },
  monthlyIncome: {
    type: DataTypes.FLOAT,
    allowNull: false
  },
  monthlyExpense: {
    type: DataTypes.FLOAT,
    allowNull: false
  },
  existingLoans: {
    type: DataTypes.INTEGER,
    allowNull: false
  },
  creditHistoryMonths: {
    type: DataTypes.INTEGER,
    allowNull: false
  },
  defaultsCount: {
    type: DataTypes.INTEGER,
    allowNull: false
  },
  dti: {
    type: DataTypes.FLOAT,
    allowNull: true
  },
  score: {
    type: DataTypes.INTEGER,
    allowNull: true
  },
  riskLevel: {
    type: DataTypes.STRING, // LOW, MEDIUM, HIGH
    allowNull: true
  },
  recommendation: {
    type: DataTypes.STRING, // APPROVE, REVIEW, REJECT
    allowNull: true
  },
  status: {
    type: DataTypes.STRING, // PENDING, APPROVED, REJECTED
    defaultValue: 'PENDING'
  },
  adminDecision: {
    type: DataTypes.STRING,
    allowNull: true
  },
  reasons: {
    type: DataTypes.JSON,
    allowNull: true
  }
}, {
  tableName: 'loan_applications',
  timestamps: true
});

module.exports = LoanApplication;
