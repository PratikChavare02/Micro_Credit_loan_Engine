const sequelize = require('../config/database');
const User = require('./User');
const Role = require('./Role');
const LoanApplication = require('./LoanApplication');
const RuleConfig = require('./RuleConfig');
const AuditLog = require('./AuditLog');

// Define Relationships
User.hasMany(LoanApplication, { foreignKey: 'userId' });
LoanApplication.belongsTo(User, { foreignKey: 'userId' });

LoanApplication.hasMany(AuditLog, { foreignKey: 'applicationId' });
AuditLog.belongsTo(LoanApplication, { foreignKey: 'applicationId' });

module.exports = {
  sequelize,
  User,
  Role,
  LoanApplication,
  RuleConfig,
  AuditLog
};
