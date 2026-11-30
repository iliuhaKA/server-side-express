const bcrypt = require('bcrypt');
const { User } = require('../models');

async function showRegister(req, res) {
    res.render('auth/register', { errors: [], values: {} });
}

async function register(req, res, next) {
    try {
        const existing = await User.findOne({ where: { email: req.body.email.trim().toLowerCase() } });
        if (existing) {
            return res.status(409).render('auth/register', {
                errors: ['Email уже зарегистрирован'],
                values: { name: req.body.name, email: req.body.email }
            });
        }

        const password = await bcrypt.hash(req.body.password, Number(process.env.BCRYPT_ROUNDS) || 10);
        await User.create({
            name: req.body.name.trim(),
            email: req.body.email.trim().toLowerCase(),
            password,
            role: 'user'
        });
        res.redirect('/login');
    } catch (error) {
        next(error);
    }
}

async function showLogin(req, res) {
    res.render('auth/login', { errors: [], values: {} });
}

async function login(req, res, next) {
    try {
        const user = await User.findOne({ where: { email: req.body.email.trim().toLowerCase() } });
        const valid = user && await bcrypt.compare(req.body.password, user.password);
        if (!valid) {
            return res.status(401).render('auth/login', {
                errors: ['Неверный email или пароль'],
                values: { email: req.body.email }
            });
        }

        await user.update({ lastLogin: new Date() });
        req.session.user = { id: user.id, name: user.name, email: user.email, role: user.role };
        res.redirect('/profile');
    } catch (error) {
        next(error);
    }
}

function logout(req, res) {
    req.session.destroy(() => res.redirect('/login'));
}

async function profile(req, res, next) {
    try {
        const user = await User.findByPk(req.session.user.id);
        if (!user) {
            return req.session.destroy(() => res.redirect('/login'));
        }
        res.render('profile', { user });
    } catch (error) {
        next(error);
    }
}

module.exports = { showRegister, register, showLogin, login, logout, profile };
