const sequelize = require('../config/database');
const Course = require('./Course');
const Teacher = require('./Teacher');
const User = require('./User');

Teacher.hasMany(Course, {
    foreignKey: 'teacherId',
    onDelete: 'RESTRICT'
});

Course.belongsTo(Teacher, {
    foreignKey: 'teacherId'
});

module.exports = { sequelize, Teacher, Course, User };
