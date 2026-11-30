const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Property = sequelize.define('Property', {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    title: { type: DataTypes.STRING(150), allowNull: false, validate: { notEmpty: true, len: [2, 150] } },
    address: { type: DataTypes.STRING(250), allowNull: false, validate: { notEmpty: true, len: [5, 250] } },
    description: { type: DataTypes.STRING(1500), allowNull: false, validate: { notEmpty: true, len: [3, 1500] } },
    price: { type: DataTypes.DECIMAL(12, 2), allowNull: false, validate: { min: 0.01, max: 999999999.99 } },
    area: { type: DataTypes.DECIMAL(8, 2), allowNull: false, validate: { min: 1, max: 100000 } },
    rooms: { type: DataTypes.INTEGER, allowNull: false, validate: { min: 0, max: 100 } },
    propertyType: {
        type: DataTypes.STRING,
        allowNull: false,
        validate: { isIn: [['apartment', 'house', 'commercial', 'land']] }
    },
    status: {
        type: DataTypes.STRING,
        allowNull: false,
        defaultValue: 'available',
        validate: { isIn: [['available', 'reserved', 'sold', 'rented']] }
    }
});

module.exports = Property;
