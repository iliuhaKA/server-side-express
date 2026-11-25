

require('dotenv').config();

const express = require('express');
const courseRoutes = require('./routes/courseRoutes');
const teacherRoutes = require('./routes/teacherRoutes');
const logger = require('./middleware/logger');
const sequelize = require('./config/database');
const { Course, Teacher } = require('./models');
const app = express();

app.set('view engine', 'ejs');
app.set('views', './views');

app.use(express.urlencoded({extended: true}));

app.use(express.static('public'));
app.use(logger);

app.use('/', courseRoutes);
app.use('/', teacherRoutes);

app.get('/statistics', async (req, res, next) => {
    try {
        const [
            teacherCount,
            courseCount,
            semesters,
            teachers
        ] = await Promise.all([
            Teacher.count(),
            Course.count(),
            Course.findAll({
                attributes: [
                    'semester',
                    [sequelize.fn('COUNT', sequelize.col('id')), 'count']
                ],
                group: ['semester'],
                order: [['semester', 'ASC']],
                raw: true
            }),
            Teacher.findAll({
                include: [{ model: Course, attributes: ['id'] }]
            })
        ]);

        const teacherCourseCounts = await Promise.all(
            teachers.map(async teacher => ({
                name: teacher.name,
                count: await Course.count({ where: { teacherId: teacher.id } })
            }))
        );
        teacherCourseCounts.sort((a, b) => b.count - a.count);

        res.render('statistics', {
            teacherCount,
            courseCount,
            semesters,
            teacherCourseCounts,
            topTeacher: teacherCourseCounts[0] || null
        });
    } catch (error) {
        next(error);
    }
});

app.use((req, res) => {
    res.status(404).render('404', {url: req.originalUrl});
});

app.use((err, req, res, next) => {
    console.error(err);
    res.status(err.status || 500).render('error', {
        message: err.message || 'Произошла внутренняя ошибка приложения.'
    });
});

async function start() {
    try {
        await sequelize.authenticate();
        console.log('Database connection established');
        await sequelize.sync();
        const port = process.env.PORT || 3000;
        app.listen(port, () => {
            console.log(`Server started on http://localhost:${port}`);
        });
    } catch (error) {
        console.error('Database connection error:', error.message);
        process.exitCode = 1;
    }
}

start();