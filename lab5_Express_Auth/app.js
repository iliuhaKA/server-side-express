

require('dotenv').config();

const express = require('express');
const http = require('http');
const fs = require('fs');
const path = require('path');
const morgan = require('morgan');
const { Server } = require('socket.io');
const session = require('express-session');
const courseRoutes = require('./routes/courseRoutes');
const teacherRoutes = require('./routes/teacherRoutes');
const authRoutes = require('./routes/authRoutes');
const sequelize = require('./config/database');
const { Course, Teacher } = require('./models');
const { isAuthenticated } = require('./middleware/auth');
const notFound = require('./middleware/notFound');
const errorHandler = require('./middleware/errorHandler');

const app = express();
const server = http.createServer(app);
const io = new Server(server);
app.set('io', io);

app.set('view engine', 'ejs');
app.set('views', './views');

app.use(express.urlencoded({extended: true}));

app.use(express.static('public'));

const logStream = fs.createWriteStream(path.join(__dirname, 'logs', 'requests.log'), { flags: 'a' });
app.use(morgan('dev'));
app.use(morgan((tokens, req, res) =>
    `${tokens.method(req, res)} ${tokens.url(req, res)} | ${tokens.status(req, res)} | ${tokens['response-time'](req, res)} ms | ${new Date().toLocaleString('ru-RU')}`,
    { stream: logStream }
));

app.use(session({
    secret: process.env.SESSION_SECRET,
    resave: false,
    saveUninitialized: false,
    cookie: {
        httpOnly:true,
         sameSite: 'lax',
         maxAge: 1000 * 60 * 60
        }
}));

app.use((req, res, next) => {
    res.locals.currentUser = req.session.user || null;
    next();
});

app.use('/', authRoutes);
app.use('/', courseRoutes);
app.use('/', teacherRoutes);

app.get('/statistics', isAuthenticated, async (req, res, next) => {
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

app.use(notFound);
app.use(errorHandler);

async function start() {
    try {
        await sequelize.authenticate();
        console.log('Database connection established');
        await sequelize.sync();
        const port = process.env.PORT || 3000;
        server.listen(port, () => {
            console.log(`Server started on http://localhost:${port}`);
        });
    } catch (error) {
        console.error('Database connection error:', error.message);
        process.exitCode = 1;
    }
}

start();