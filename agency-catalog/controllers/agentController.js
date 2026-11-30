const { Agent, Property } = require('../models');

async function index(req, res, next) {
    try {
        const agents = await Agent.findAll({ order: [['name', 'ASC']] });
        res.render('agents/index', { agents });
    } catch (error) {
        next(error);
    }
}

async function showCreate(req, res) {
    res.render('agents/create', { errors: [], values: {} });
}

async function create(req, res, next) {
    try {
        await Agent.create({
            name: req.body.name.trim(),
            email: req.body.email.trim().toLowerCase(),
            phone: req.body.phone.trim(),
            specialization: req.body.specialization.trim(),
            experienceYears: req.body.experienceYears,
            isActive: req.body.isActive === 'true' || req.body.isActive === 'on'
        });
        res.redirect('/agents');
    } catch (error) {
        if (error.name === 'SequelizeUniqueConstraintError') {
            return res.status(409).render('agents/create', {
                errors: ['Агент с таким email уже существует'],
                values: req.body
            });
        }
        next(error);
    }
}

async function show(req, res, next) {
    try {
        const agent = await Agent.findByPk(req.params.id, { include: [{ model: Property }] });
        if (!agent) return res.status(404).render('404');
        res.render('agents/details', { agent });
    } catch (error) {
        next(error);
    }
}

async function showEdit(req, res, next) {
    try {
        const agent = await Agent.findByPk(req.params.id);
        if (!agent) return res.status(404).render('404');
        res.render('agents/edit', { errors: [], agent, values: agent.toJSON() });
    } catch (error) {
        next(error);
    }
}

async function update(req, res, next) {
    try {
        const agent = await Agent.findByPk(req.params.id);
        if (!agent) return res.status(404).render('404');
        await agent.update({
            name: req.body.name.trim(),
            email: req.body.email.trim().toLowerCase(),
            phone: req.body.phone.trim(),
            specialization: req.body.specialization.trim(),
            experienceYears: req.body.experienceYears,
            isActive: req.body.isActive === 'true' || req.body.isActive === 'on'
        });
        res.redirect(`/agents/${agent.id}`);
    } catch (error) {
        if (error.name === 'SequelizeUniqueConstraintError') {
            return res.status(409).render('agents/edit', {
                errors: ['Агент с таким email уже существует'],
                agent: { id: req.params.id },
                values: { ...req.body, id: req.params.id }
            });
        }
        next(error);
    }
}

async function remove(req, res, next) {
    try {
        const agent = await Agent.findByPk(req.params.id);
        if (!agent) return res.status(404).render('404');
        await agent.destroy();
        res.redirect('/agents');
    } catch (error) {
        if (error.name === 'SequelizeForeignKeyConstraintError') {
            return res.status(409).render('error', {
                status: 409,
                message: 'Нельзя удалить агента, которому назначены объекты недвижимости'
            });
        }
        next(error);
    }
}

module.exports = { index, showCreate, create, show, showEdit, update, remove };
