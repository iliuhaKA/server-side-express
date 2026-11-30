const { Category, Product } = require('../models');

async function index(req, res, next) {
    try {
        const categories = await Category.findAll({ order: [['position', 'ASC'], ['name', 'ASC']] });
        res.render('categories/index', { categories });
    } catch (error) {
        next(error);
    }
}

async function showCreate(req, res) {
    res.render('categories/create', { errors: [], values: {} });
}

async function create(req, res, next) {
    try {
        await Category.create({
            name: req.body.name.trim(),
            description: req.body.description.trim(),
            position: req.body.position,
            isActive: req.body.isActive === 'true' || req.body.isActive === 'on'
        });
        res.redirect('/categories');
    } catch (error) {
        if (error.name === 'SequelizeUniqueConstraintError') {
            return res.status(409).render('categories/create', {
                errors: ['Категория с таким названием уже существует'],
                values: req.body
            });
        }
        next(error);
    }
}

async function show(req, res, next) {
    try {
        const category = await Category.findByPk(req.params.id, {
            include: [{ model: Product }]
        });
        if (!category) return res.status(404).render('404');
        res.render('categories/details', { category });
    } catch (error) {
        next(error);
    }
}

async function showEdit(req, res, next) {
    try {
        const category = await Category.findByPk(req.params.id);
        if (!category) return res.status(404).render('404');
        res.render('categories/edit', { errors: [], category, values: category.toJSON() });
    } catch (error) {
        next(error);
    }
}

async function update(req, res, next) {
    try {
        const category = await Category.findByPk(req.params.id);
        if (!category) return res.status(404).render('404');
        await category.update({
            name: req.body.name.trim(),
            description: req.body.description.trim(),
            position: req.body.position,
            isActive: req.body.isActive === 'true' || req.body.isActive === 'on'
        });
        res.redirect(`/categories/${category.id}`);
    } catch (error) {
        if (error.name === 'SequelizeUniqueConstraintError') {
            return res.status(409).render('categories/edit', {
                errors: ['Категория с таким названием уже существует'],
                category: { id: req.params.id },
                values: req.body
            });
        }
        next(error);
    }
}

async function remove(req, res, next) {
    try {
        const category = await Category.findByPk(req.params.id);
        if (!category) return res.status(404).render('404');
        await category.destroy();
        res.redirect('/categories');
    } catch (error) {
        if (error.name === 'SequelizeForeignKeyConstraintError') {
            return res.status(409).render('error', {
                status: 409,
                message: 'Нельзя удалить категорию, к которой привязаны товары'
            });
        }
        next(error);
    }
}

module.exports = { index, showCreate, create, show, showEdit, update, remove };
