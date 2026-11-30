const { body, param, validationResult } = require('express-validator');
const { Agent } = require('../models');

const registerValidation = [
    body('name').trim().isLength({ min: 2, max: 100 }).withMessage('Имя должно содержать от 2 до 100 символов'),
    body('email').trim().isEmail().withMessage('Введите корректный email'),
    body('password').isLength({ min: 6 }).withMessage('Пароль должен содержать минимум 6 символов'),
    body('confirmPassword').custom((value, { req }) => {
        if (value !== req.body.password) throw new Error('Пароли не совпадают');
        return true;
    })
];

const loginValidation = [
    body('email').trim().isEmail().withMessage('Введите корректный email'),
    body('password').notEmpty().withMessage('Введите пароль')
];

const agentValidation = [
    body('name').trim().isLength({ min: 2, max: 120 }).withMessage('Имя должно содержать от 2 до 120 символов'),
    body('email').trim().isEmail().withMessage('Введите корректный email'),
    body('phone').trim().isLength({ min: 5, max: 30 }).withMessage('Укажите корректный телефон'),
    body('specialization').trim().isLength({ min: 2, max: 120 }).withMessage('Укажите специализацию'),
    body('experienceYears').isInt({ min: 0, max: 60 }).withMessage('Стаж должен быть целым числом от 0 до 60'),
    body('isActive').optional({ checkFalsy: true }).isBoolean().withMessage('Некорректное значение активности')
];

const propertyValidation = [
    body('title').trim().isLength({ min: 2, max: 150 }).withMessage('Название должно содержать от 2 до 150 символов'),
    body('address').trim().isLength({ min: 5, max: 250 }).withMessage('Укажите корректный адрес'),
    body('description').trim().isLength({ min: 3, max: 1500 }).withMessage('Описание должно содержать от 3 до 1500 символов'),
    body('price').isFloat({ min: 0.01, max: 999999999.99 }).withMessage('Цена должна быть положительным числом'),
    body('area').isFloat({ min: 1, max: 100000 }).withMessage('Площадь должна быть от 1 до 100000 м²'),
    body('rooms').isInt({ min: 0, max: 100 }).withMessage('Количество комнат должно быть целым числом от 0 до 100'),
    body('propertyType').isIn(['apartment', 'house', 'commercial', 'land']).withMessage('Выберите корректный тип недвижимости'),
    body('status').isIn(['available', 'reserved', 'sold', 'rented']).withMessage('Выберите корректный статус'),
    body('agentId').isInt({ min: 1 }).withMessage('Выберите агента')
];

const idValidation = [
    param('id').isInt({ min: 1 }).withMessage('Некорректный идентификатор')
];

function handleValidation(view, valuesKey) {
    return (req, res, next) => {
        const result = validationResult(req);
        if (!result.isEmpty()) {
            const values = { ...req.body };
            if (req.params.id) values.id = req.params.id;
            delete values.password;
            delete values.confirmPassword;
            return res.status(400).render(view, {
                errors: result.array().map(error => error.msg),
                [valuesKey]: values
            });
        }
        next();
    };
}

function handleIdValidation(req, res, next) {
    const result = validationResult(req);
    if (!result.isEmpty()) {
        return res.status(400).render('error', {
            status: 400,
            message: result.array().map(error => error.msg).join('. ')
        });
    }
    next();
}

function handlePropertyValidation(view) {
    return async (req, res, next) => {
        const result = validationResult(req);
        if (result.isEmpty()) return next();

        try {
            const values = { ...req.body };
            if (req.params.id) values.id = req.params.id;
            const agents = await Agent.findAll({ order: [['name', 'ASC']] });
            res.status(400).render(view, {
                errors: result.array().map(error => error.msg),
                values,
                agents
            });
        } catch (error) {
            next(error);
        }
    };
}

module.exports = {
    registerValidation,
    loginValidation,
    agentValidation,
    propertyValidation,
    idValidation,
    handleIdValidation,
    handlePropertyValidation,
    handleValidation
};
