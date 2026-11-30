module.exports = function errorHandler(error, req, res, next) {
    console.error(error.message);
    const status = error.status || 500;
    res.status(status).render('error', {
        status,
        message: status === 500 ? 'Внутренняя ошибка сервера' : error.message
    });
};
