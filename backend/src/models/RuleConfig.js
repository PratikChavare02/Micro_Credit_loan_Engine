const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const RuleConfig = sequelize.define('RuleConfig', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  ruleName: {
    type: DataTypes.STRING,
    allowNull: false,
    unique: true
  },
  ruleValue: {
    type: DataTypes.FLOAT,
    allowNull: false
  },
  description: {
    type: DataTypes.STRING,
    allowNull: true
  },
  active: {
    type: DataTypes.BOOLEAN,
    defaultValue: true
  }
}, {
  tableName: 'rule_config',
  timestamps: true
});

module.exports = RuleConfig;
