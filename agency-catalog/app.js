require('dotenv').config();

const express = require('express');
const http = require('http');
const fs = require('fs');
const path = require('path');
const morgan = require('morgan');
const session = require('express-session');
const { Server } = require('socket.io');

const sequelize = require('./config/database');
const authRoutes = require('./routes/authRoutes');
const agentRoutes = require('./routes/agentRoutes');
const propertyRoutes = require('./routes/propertyRoutes');
const { Agent, Property } = require('./models');
const { isAuthenticated } = require('./middleware/auth');
const notFound = require('./middleware/notFound');
const errorHandler = require('./middleware/errorHandler');

const app = express();
const server = http.createServer(app);
const io = new Server(server);
app.set('io', io);

app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, 'public')));

if (!fs.existsSync(path.join(__dirname, 'logs'))) {
    fs.mkdirSync(path.join(__dirname, 'logs'));
}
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
    cookie: { httpOnly: true, sameSite: 'lax', maxAge: 60 * 60 * 1000 }
}));

app.use((req, res, next) => {
    res.locals.currentUser = req.session.user || null;
    res.locals.propertyTypeLabel = type => ({
        apartment: 'Квартира',
        house: 'Дом',
        commercial: 'Коммерческая недвижимость',
        land: 'Земельный участок'
    }[type] || type);
    res.locals.propertyStatusLabel = status => ({
        available: 'Доступен',
        reserved: 'Забронирован',
        sold: 'Продан',
        rented: 'Сдан в аренду'
    }[status] || status);
    next();
});

app.get('/', (req, res) => res.redirect('/properties'));
app.use('/', authRoutes);
app.use('/', agentRoutes);
app.use('/', propertyRoutes);

app.get('/statistics', isAuthenticated, async (req, res, next) => {
    try {
        const [propertyCount, agentCount, statusRows, averageRow, highestProperty] = await Promise.all([
            Property.count(),
            Agent.count(),
            Property.findAll({
                attributes: [
                    'status',
                    [sequelize.fn('COUNT', sequelize.col('id')), 'count']
                ],
                group: ['status'],
                order: [['status', 'ASC']],
                raw: true
            }),
            Property.findOne({
                attributes: [[sequelize.fn('AVG', sequelize.col('price')), 'averagePrice']],
                raw: true
            }),
            Property.findOne({
                include: [{ model: Agent, attributes: ['name'] }],
                order: [['price', 'DESC']]
            })
        ]);

        res.render('statistics', {
            propertyCount,
            agentCount,
            statusRows,
            averagePrice: averageRow ? Number(averageRow.averagePrice) : 0,
            highestProperty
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
        await sequelize.sync();
        server.listen(process.env.PORT || 3000, () => {
            console.log(`Server started on http://localhost:${process.env.PORT || 3000}`);
        });
    } catch (error) {
        console.error('Database connection error:', error.message);
        process.exitCode = 1;
    }
}

start();
