const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const LoanApplication = sequelize.define('LoanApplication', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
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
  decision: {
    type: DataTypes.STRING, // APPROVED, REVIEW, REJECTED
    allowNull: true
  },
  riskLevel: {
    type: DataTypes.STRING, // LOW, MEDIUM, HIGH, CRITICAL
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
