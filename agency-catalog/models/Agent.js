const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Agent = sequelize.define('Agent', {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    name: { type: DataTypes.STRING(120), allowNull: false, validate: { notEmpty: true, len: [2, 120] } },
    email: { type: DataTypes.STRING(255), allowNull: false, unique: true, validate: { isEmail: true } },
    phone: { type: DataTypes.STRING(30), allowNull: false, validate: { notEmpty: true, len: [5, 30] } },
    specialization: { type: DataTypes.STRING(120), allowNull: false, validate: { notEmpty: true, len: [2, 120] } },
    experienceYears: { type: DataTypes.INTEGER, allowNull: false, validate: { min: 0, max: 60 } },
    isActive: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: true }
});

module.exports = Agent;
