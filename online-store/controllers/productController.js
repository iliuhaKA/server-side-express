const { Op } = require('sequelize');
const sequelize = require('../config/database');
const { Product, Category } = require('../models');

async function index(req, res, next) {
    try {
        const { search = '', categoryId = '', status = '', sort = 'name', direction = 'ASC' } = req.query;
        const where = {};
        if (search.trim()) {
            where.name = { [Op.iLike]: `%${search.trim()}%` };
        }
        if (categoryId) where.categoryId = categoryId;
        if (status) where.status = status;

        const allowedSort = ['name', 'price', 'stock', 'brand'];
        const sortField = allowedSort.includes(sort) ? sort : 'name';
        const sortDirection = direction === 'DESC' ? 'DESC' : 'ASC';

        const [products, categories] = await Promise.all([
            Product.findAll({
                where,
                include: [{ model: Category, attributes: ['id', 'name'] }],
                order: [[sortField, sortDirection]]
            }),
            Category.findAll({ order: [['name', 'ASC']] })
        ]);
        res.render('products/index', {
            products,
            categories,
            filters: { search, categoryId, status, sort: sortField, direction: sortDirection }
        });
    } catch (error) {
        next(error);
    }
}

async function showCreate(req, res, next) {
    try {
        const categories = await Category.findAll({ where: { isActive: true }, order: [['name', 'ASC']] });
        res.render('products/create', { errors: [], categories, values: {} });
    } catch (error) {
        next(error);
    }
}

async function create(req, res, next) {
    try {
        const category = await Category.findByPk(req.body.categoryId);
        if (!category) {
            return res.status(400).render('products/create', {
                errors: ['Выбранная категория не существует'],
                categories: await Category.findAll({ order: [['name', 'ASC']] }),
                values: req.body
            });
        }

        const product = await Product.create({
            name: req.body.name.trim(),
            description: req.body.description.trim(),
            price: req.body.price,
            stock: req.body.stock,
            brand: req.body.brand.trim(),
            status: req.body.status,
            categoryId: req.body.categoryId
        });

        req.app.get('io').emit('product-created', {
            name: product.name,
            adminName: req.session.user.name,
            date: new Date().toISOString()
        });
        res.redirect(`/products/${product.id}`);
    } catch (error) {
        if (error.name === 'SequelizeUniqueConstraintError') {
            return res.status(409).render('products/create', {
                errors: ['Такой товар уже существует'],
                categories: await Category.findAll({ order: [['name', 'ASC']] }),
                values: req.body
            });
        }
        next(error);
    }
}

async function show(req, res, next) {
    try {
        const product = await Product.findByPk(req.params.id, {
            include: [{ model: Category }]
        });
        if (!product) return res.status(404).render('404');
        res.render('products/details', { product });
    } catch (error) {
        next(error);
    }
}

async function showEdit(req, res, next) {
    try {
        const [product, categories] = await Promise.all([
            Product.findByPk(req.params.id),
            Category.findAll({ order: [['name', 'ASC']] })
        ]);
        if (!product) return res.status(404).render('404');
        res.render('products/edit', { errors: [], product, categories, values: product.toJSON() });
    } catch (error) {
        next(error);
    }
}

async function update(req, res, next) {
    try {
        const [product, category] = await Promise.all([
            Product.findByPk(req.params.id),
            Category.findByPk(req.body.categoryId)
        ]);
        if (!product) return res.status(404).render('404');
        if (!category) {
            return res.status(400).render('products/edit', {
                errors: ['Выбранная категория не существует'],
                product,
                categories: await Category.findAll({ order: [['name', 'ASC']] }),
                values: req.body
            });
        }
        await product.update({
            name: req.body.name.trim(),
            description: req.body.description.trim(),
            price: req.body.price,
            stock: req.body.stock,
            brand: req.body.brand.trim(),
            status: req.body.status,
            categoryId: req.body.categoryId
        });
        res.redirect(`/products/${product.id}`);
    } catch (error) {
        next(error);
    }
}

async function remove(req, res, next) {
    try {
        const product = await Product.findByPk(req.params.id);
        if (!product) return res.status(404).render('404');
        await product.destroy();
        res.redirect('/products');
    } catch (error) {
        next(error);
    }
}

module.exports = { index, showCreate, create, show, showEdit, update, remove, sequelize };
