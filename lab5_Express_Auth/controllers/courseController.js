const { Op } = require('sequelize');
const { Course, Teacher } = require('../models');

function adminAction(req, action, courseId) {
    console.log(`ADMIN ACTION | ${req.session.user.email} | ${action} COURSE | Course ID: ${courseId} | ${new Date().toLocaleString('ru-RU')}`);
}

async function getCourses(req, res, next) {
    try {
        const search = req.query.search ? String(req.query.search).trim() : '';
        const teacherId = req.query.teacherId ? String(req.query.teacherId).trim() : '';
        const semester = req.query.semester ? String(req.query.semester).trim() : '';
        const where = {};

        if (search) where.title = { [Op.iLike]: `%${search}%` };
        if (teacherId) {
            const parsedTeacherId = Number(teacherId);
            if (Number.isInteger(parsedTeacherId)) where.teacherId = parsedTeacherId;
        }
        if (semester) {
            const parsedSemester = Number(semester);
            if (Number.isInteger(parsedSemester)) where.semester = parsedSemester;
        }

        const [courses, teachers] = await Promise.all([
            Course.findAll({ where, include: Teacher, order: [['id', 'ASC']] }),
            Teacher.findAll({ order: [['name', 'ASC']] })
        ]);
        res.render('courses/index', { courses, teachers, search, teacherId, semester });
    } catch (error) {
        next(error);
    }
}

async function getCourseById(req, res, next) {
    try {
        if (!Number.isInteger(Number(req.params.id))) return res.status(404).render('404', { url: req.originalUrl });
        const course = await Course.findByPk(req.params.id, { include: Teacher });
        if (!course) return res.status(404).render('404', { url: req.originalUrl });
        res.render('courses/details', { course });
    } catch (error) {
        next(error);
    }
}

async function showCreateForm(req, res, next) {
    try {
        const teachers = await Teacher.findAll({ order: [['name', 'ASC']] });
        res.render('courses/create', { course: {}, teachers, errors: [] });
    } catch (error) {
        next(error);
    }
}

async function addCourse(req, res, next) {
    try {
        const teacher = await Teacher.findByPk(req.body.teacherId);
        if (!teacher) return renderCourseForm(req, res, 'courses/create', 'Преподаватель не найден');
        const course = await Course.create({
            title: req.body.title.trim(),
            credits: Number(req.body.credits),
            semester: Number(req.body.semester),
            description: req.body.description.trim(),
            teacherId: teacher.id
        });
        adminAction(req, 'CREATE', course.id);
        const io = req.app.get('io');
        if (io) io.emit('courseCreated', {
            title: course.title,
            teacherName: teacher.name,
            createdAt: new Date()
        });
        res.redirect('/courses');
    } catch (error) {
        next(error);
    }
}

async function showEditForm(req, res, next) {
    try {
        const [course, teachers] = await Promise.all([
            Course.findByPk(req.params.id, { include: Teacher }),
            Teacher.findAll({ order: [['name', 'ASC']] })
        ]);
        if (!course) return res.status(404).render('404', { url: req.originalUrl });
        res.render('courses/edit', { course, teachers, errors: [] });
    } catch (error) {
        next(error);
    }
}

async function updateCourse(req, res, next) {
    try {
        const course = await Course.findByPk(req.params.id);
        if (!course) return res.status(404).render('404', { url: req.originalUrl });
        const teacher = await Teacher.findByPk(req.body.teacherId);
        if (!teacher) return renderCourseForm(req, res, 'courses/edit', 'Преподаватель не найден', course);
        await course.update({
            title: req.body.title.trim(),
            credits: Number(req.body.credits),
            semester: Number(req.body.semester),
            description: req.body.description.trim(),
            teacherId: teacher.id
        });
        adminAction(req, 'UPDATE', course.id);
        res.redirect(`/courses/${course.id}`);
    } catch (error) {
        next(error);
    }
}

async function deleteCourse(req, res, next) {
    try {
        const course = await Course.findByPk(req.params.id);
        if (!course) return res.status(404).render('404', { url: req.originalUrl });
        await course.destroy();
        adminAction(req, 'DELETE', course.id);
        res.redirect('/courses');
    } catch (error) {
        next(error);
    }
}

async function renderCourseForm(req, res, view, message, existingCourse) {
    const teachers = await Teacher.findAll({ order: [['name', 'ASC']] });
    const course = existingCourse || {
        title: req.body.title || '',
        credits: req.body.credits || '',
        semester: req.body.semester || '',
        description: req.body.description || '',
        teacherId: req.body.teacherId || ''
    };
    res.status(400).render(view, { course, teachers, errors: [message] });
}

module.exports = {
    getCourses,
    getCourseById,
    updateCourse,
    addCourse,
    deleteCourse,
    showCreateForm,
    showEditForm
};
