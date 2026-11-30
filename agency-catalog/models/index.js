const sequelize = require('../config/database');
const User = require('./User');
const Agent = require('./Agent');
const Property = require('./Property');

Agent.hasMany(Property, {
    foreignKey: 'agentId',
    onDelete: 'RESTRICT'
});

Property.belongsTo(Agent, {
    foreignKey: 'agentId',
    allowNull: false
});

module.exports = { sequelize, User, Agent, Property };
