const { body, validationResult } = require('express-validator');

const registerValidation = [
    body('name').trim().isLength({ min: 2 }).withMessage('Имя должно содержать минимум два символа'),
    body('email').trim().isEmail().withMessage('Некорректный формат email'),
    body('password').isLength({ min: 6 }).withMessage('Пароль должен содержать минимум шесть символов'),
    body('confirmPassword').custom((value, { req }) => {
        if (value !== req.body.password) throw new Error('Пароли не совпадают');
        return true;
    })
];

const loginValidation = [
    body('email').trim().isEmail().withMessage('Некорректный формат email'),
    body('password').notEmpty().withMessage('Введите пароль')
];

const teacherValidation = [
    body('name').trim().notEmpty().withMessage('Имя обязательно'),
    body('email').trim().isEmail().withMessage('Некорректный формат email'),
    body('department').trim().notEmpty().withMessage('Кафедра обязательна'),
    body('academicDegree').trim().notEmpty().withMessage('Учёная степень обязательна')
];

const courseValidation = [
    body('title').trim().notEmpty().withMessage('Название дисциплины обязательно'),
    body('credits').isInt({ min: 1 }).withMessage('Количество кредитов должно быть положительным числом'),
    body('semester').isInt({ min: 1, max: 8 }).withMessage('Семестр должен находиться в диапазоне от 1 до 8'),
    body('description').trim().notEmpty().withMessage('Описание обязательно'),
    body('teacherId').isInt({ min: 1 }).withMessage('Выберите преподавателя')
];

function handleValidation(view, dataName) {
    return (req, res, next) => {
        const errors = validationResult(req);
        if (errors.isEmpty()) return next();
        const messages = errors.array().map(error => error.msg);
        res.status(400).render(view, {
            [dataName]: req.body,
            errors: messages
        });
    };
}

function handleTeacherValidation(req, res, next) {
    const result = validationResult(req);
    if (result.isEmpty()) return next();
    res.status(400).render(req.path.endsWith('/edit') ? 'teachers/edit' : 'teachers/create', {
        teacher: req.body,
        errors: result.array().map(error => error.msg)
    });
}

async function handleCourseValidation(req, res, next) {
    const result = validationResult(req);
    if (result.isEmpty()) return next();
    try {
        const { Teacher } = require('../models');
        const teachers = await Teacher.findAll({ order: [['name', 'ASC']] });
        res.status(400).render(req.path.endsWith('/edit') ? 'courses/edit' : 'courses/create', {
            course: req.body,
            teachers,
            errors: result.array().map(error => error.msg)
        });
    } catch (error) {
        next(error);
    }
}

module.exports = { registerValidation, loginValidation, teacherValidation, courseValidation, handleValidation, handleTeacherValidation, handleCourseValidation };