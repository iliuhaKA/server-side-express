const { Op } = require('sequelize');
const { Teacher, Course } = require('../models');

function adminAction(req, action, teacherId) {
    console.log(`ADMIN ACTION | ${req.session.user.email} | ${action} TEACHER | Teacher ID: ${teacherId} | ${new Date().toLocaleString('ru-RU')}`);
}

function emailIsValid(email) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

async function getTeachers(req, res, next) {
    try {
        const teachers = await Teacher.findAll({
            include: [{ model: Course, attributes: ['id'] }],
            order: [['id', 'ASC']]
        });
        res.render('teachers/index', { teachers });
    } catch (error) {
        next(error);
    }
}

async function showCreateForm(req, res) {
    res.render('teachers/create', { teacher: {}, errors: [] });
}

async function addTeacher(req, res, next) {
    try {
        const teacher = await validateAndCreateOrUpdate(req, res, null);
        if (teacher) {
            adminAction(req, 'CREATE', teacher.id);
            res.redirect('/teachers');
        }
    } catch (error) {
        next(error);
    }
}

async function getTeacherById(req, res, next) {
    try {
        if (!Number.isInteger(Number(req.params.id))) {
            return res.status(404).render('404', { url: req.originalUrl });
        }
        const teacher = await Teacher.findByPk(req.params.id, {
            include: [{ model: Course }]
        });
        if (!teacher) return res.status(404).render('404', { url: req.originalUrl });
        res.render('teachers/details', { teacher });
    } catch (error) {
        next(error);
    }
}

async function showEditForm(req, res, next) {
    try {
        const teacher = await Teacher.findByPk(req.params.id);
        if (!teacher) return res.status(404).render('404', { url: req.originalUrl });
        res.render('teachers/edit', { teacher, errors: [] });
    } catch (error) {
        next(error);
    }
}

async function updateTeacher(req, res, next) {
    try {
        const teacher = await Teacher.findByPk(req.params.id);
        if (!teacher) return res.status(404).render('404', { url: req.originalUrl });
        const updated = await validateAndCreateOrUpdate(req, res, teacher);
        if (updated) {
            adminAction(req, 'UPDATE', teacher.id);
            res.redirect(`/teachers/${teacher.id}`);
        }
    } catch (error) {
        next(error);
    }
}

async function validateAndCreateOrUpdate(req, res, existingTeacher) {
    const name = String(req.body.name || '').trim();
    const email = String(req.body.email || '').trim();
    const department = String(req.body.department || '').trim();
    const academicDegree = String(req.body.academicDegree || '').trim();
    const errors = [];

    if (!name) errors.push('Имя обязательно');
    if (!email) errors.push('Email обязателен');
    else if (!emailIsValid(email)) errors.push('Некорректный формат email');
    if (!department) errors.push('Кафедра обязательна');
    if (!academicDegree) errors.push('Учёная степень обязательна');

    if (email) {
        const where = { email };
        if (existingTeacher) where.id = { [Op.ne]: existingTeacher.id };
        if (await Teacher.findOne({ where })) errors.push('Email уже используется другим преподавателем');
    }

    if (errors.length > 0) {
        const view = existingTeacher ? 'teachers/edit' : 'teachers/create';
        const teacher = existingTeacher ? existingTeacher : {};
        if (existingTeacher) Object.assign(teacher, { name, email, department, academicDegree });
        else Object.assign(teacher, { name, email, department, academicDegree });
        res.status(400).render(view, { teacher, errors });
        return null;
    }

    const values = { name, email, department, academicDegree };
    if (existingTeacher) {
        await existingTeacher.update(values);
        return existingTeacher;
    }
    return Teacher.create(values);
}

async function deleteTeacher(req, res, next) {
    try {
        const teacher = await Teacher.findByPk(req.params.id, {
            include: [{ model: Course, attributes: ['id'] }]
        });
        if (!teacher) return res.status(404).render('404', { url: req.originalUrl });
        if (teacher.Courses && teacher.Courses.length > 0) {
            return res.status(400).render('teachers/index', {
                teachers: await Teacher.findAll({
                    include: [{ model: Course, attributes: ['id'] }],
                    order: [['id', 'ASC']]
                }),
                error: 'Невозможно удалить преподавателя, у которого есть курсы'
            });
        }
        await teacher.destroy();
        adminAction(req, 'DELETE', teacher.id);
        res.redirect('/teachers');
    } catch (error) {
        next(error);
    }
}

module.exports = {
    getTeachers,
    showCreateForm,
    addTeacher,
    getTeacherById,
    showEditForm,
    updateTeacher,
    deleteTeacher
};
