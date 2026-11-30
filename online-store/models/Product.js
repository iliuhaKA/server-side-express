const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Product = sequelize.define('Product', {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    name: { type: DataTypes.STRING(150), allowNull: false, validate: { notEmpty: true, len: [2, 150] } },
    description: { type: DataTypes.STRING(1000), allowNull: false, validate: { notEmpty: true, len: [3, 1000] } },
    price: { type: DataTypes.DECIMAL(10, 2), allowNull: false, validate: { isDecimal: true, min: 0.01, max: 999999.99 } },
    stock: { type: DataTypes.INTEGER, allowNull: false, validate: { isInt: true, min: 0, max: 100000 } },
    brand: { type: DataTypes.STRING(100), allowNull: false, validate: { notEmpty: true, len: [2, 100] } },
    status: { type: DataTypes.STRING, allowNull: false, defaultValue: 'active', validate: { isIn: [['active', 'inactive', 'out_of_stock']] } }
});

module.exports = Product;
