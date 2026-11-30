const { body, param, validationResult } = require('express-validator');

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

const categoryValidation = [
    body('name').trim().isLength({ min: 2, max: 100 }).withMessage('Название должно содержать от 2 до 100 символов'),
    body('description').trim().isLength({ min: 3, max: 500 }).withMessage('Описание должно содержать от 3 до 500 символов'),
    body('position').isInt({ min: 1, max: 100 }).withMessage('Позиция должна быть целым числом от 1 до 100'),
    body('isActive').optional({ checkFalsy: true }).isBoolean().withMessage('Некорректное значение активности')
];

const productValidation = [
    body('name').trim().isLength({ min: 2, max: 150 }).withMessage('Название должно содержать от 2 до 150 символов'),
    body('description').trim().isLength({ min: 3, max: 1000 }).withMessage('Описание должно содержать от 3 до 1000 символов'),
    body('price').isFloat({ min: 0.01, max: 999999.99 }).withMessage('Цена должна быть от 0.01 до 999999.99'),
    body('stock').isInt({ min: 0, max: 100000 }).withMessage('Количество должно быть целым числом от 0 до 100000'),
    body('brand').trim().isLength({ min: 2, max: 100 }).withMessage('Бренд должен содержать от 2 до 100 символов'),
    body('status').isIn(['active', 'inactive', 'out_of_stock']).withMessage('Некорректный статус'),
    body('categoryId').isInt({ min: 1 }).withMessage('Выберите категорию')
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

module.exports = {
    registerValidation,
    loginValidation,
    categoryValidation,
    productValidation,
    idValidation,
    handleValidation
};
