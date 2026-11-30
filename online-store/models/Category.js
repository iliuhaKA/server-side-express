const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Category = sequelize.define('Category', {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    name: { type: DataTypes.STRING(100), allowNull: false, unique: true, validate: { notEmpty: true, len: [2, 100] } },
    description: { type: DataTypes.STRING(500), allowNull: false, validate: { notEmpty: true, len: [3, 500] } },
    position: { type: DataTypes.INTEGER, allowNull: false, validate: { isInt: true, min: 1, max: 100 } },
    isActive: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: true }
});

module.exports = Category;
