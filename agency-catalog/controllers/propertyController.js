const { Op } = require('sequelize');
const { Agent, Property } = require('../models');

async function index(req, res, next) {
    try {
        const search = typeof req.query.search === 'string' ? req.query.search : '';
        const propertyType = typeof req.query.propertyType === 'string' ? req.query.propertyType : '';
        const status = typeof req.query.status === 'string' ? req.query.status : '';
        const sort = typeof req.query.sort === 'string' ? req.query.sort : 'title';
        const direction = typeof req.query.direction === 'string' ? req.query.direction : 'ASC';
        const where = {};
        if (search.trim()) {
            where[Op.or] = [
                { title: { [Op.iLike]: `%${search.trim()}%` } },
                { address: { [Op.iLike]: `%${search.trim()}%` } }
            ];
        }
        if (['apartment', 'house', 'commercial', 'land'].includes(propertyType)) where.propertyType = propertyType;
        if (['available', 'reserved', 'sold', 'rented'].includes(status)) where.status = status;

        const allowedSort = ['title', 'price', 'area', 'rooms'];
        const sortField = allowedSort.includes(sort) ? sort : 'title';
        const sortDirection = direction === 'DESC' ? 'DESC' : 'ASC';

        const [properties, agents] = await Promise.all([
            Property.findAll({
                where,
                include: [{ model: Agent, attributes: ['id', 'name'] }],
                order: [[sortField, sortDirection]]
            }),
            Agent.findAll({ order: [['name', 'ASC']] })
        ]);
        res.render('properties/index', {
            properties,
            agents,
            filters: { search, propertyType, status, sort: sortField, direction: sortDirection }
        });
    } catch (error) {
        next(error);
    }
}

async function showCreate(req, res, next) {
    try {
        const agents = await Agent.findAll({ where: { isActive: true }, order: [['name', 'ASC']] });
        res.render('properties/create', { errors: [], agents, values: {} });
    } catch (error) {
        next(error);
    }
}

async function create(req, res, next) {
    try {
        const agent = await Agent.findByPk(req.body.agentId);
        if (!agent) {
            return res.status(400).render('properties/create', {
                errors: ['Выбранный агент не существует'],
                agents: await Agent.findAll({ order: [['name', 'ASC']] }),
                values: req.body
            });
        }

        const property = await Property.create({
            title: req.body.title.trim(),
            address: req.body.address.trim(),
            description: req.body.description.trim(),
            price: req.body.price,
            area: req.body.area,
            rooms: req.body.rooms,
            propertyType: req.body.propertyType,
            status: req.body.status,
            agentId: req.body.agentId
        });

        req.app.get('io').emit('property-created', {
            name: property.title,
            adminName: req.session.user.name,
            date: new Date().toISOString()
        });
        res.redirect(`/properties/${property.id}`);
    } catch (error) {
        next(error);
    }
}

async function show(req, res, next) {
    try {
        const property = await Property.findByPk(req.params.id, { include: [{ model: Agent }] });
        if (!property) return res.status(404).render('404');
        res.render('properties/details', { property });
    } catch (error) {
        next(error);
    }
}

async function showEdit(req, res, next) {
    try {
        const [property, agents] = await Promise.all([
            Property.findByPk(req.params.id),
            Agent.findAll({ order: [['name', 'ASC']] })
        ]);
        if (!property) return res.status(404).render('404');
        res.render('properties/edit', { errors: [], property, agents, values: property.toJSON() });
    } catch (error) {
        next(error);
    }
}

async function update(req, res, next) {
    try {
        const [property, agent] = await Promise.all([
            Property.findByPk(req.params.id),
            Agent.findByPk(req.body.agentId)
        ]);
        if (!property) return res.status(404).render('404');
        if (!agent) {
            return res.status(400).render('properties/edit', {
                errors: ['Выбранный агент не существует'],
                property,
                agents: await Agent.findAll({ order: [['name', 'ASC']] }),
                values: { ...req.body, id: req.params.id }
            });
        }
        await property.update({
            title: req.body.title.trim(),
            address: req.body.address.trim(),
            description: req.body.description.trim(),
            price: req.body.price,
            area: req.body.area,
            rooms: req.body.rooms,
            propertyType: req.body.propertyType,
            status: req.body.status,
            agentId: req.body.agentId
        });
        res.redirect(`/properties/${property.id}`);
    } catch (error) {
        next(error);
    }
}

async function remove(req, res, next) {
    try {
        const property = await Property.findByPk(req.params.id);
        if (!property) return res.status(404).render('404');
        await property.destroy();
        res.redirect('/properties');
    } catch (error) {
        next(error);
    }
}

module.exports = { index, showCreate, create, show, showEdit, update, remove };
