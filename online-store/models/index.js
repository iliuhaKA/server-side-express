const sequelize = require('../config/database');
const User = require('./User');
const Category = require('./Category');
const Product = require('./Product');

Category.hasMany(Product, {
    foreignKey: 'categoryId',
    onDelete: 'RESTRICT'
});

Product.belongsTo(Category, {
    foreignKey: 'categoryId',
    allowNull: false
});

module.exports = { sequelize, User, Category, Product };
