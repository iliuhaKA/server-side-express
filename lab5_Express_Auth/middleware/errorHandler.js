module.exports = (err, req, res, next) => {
    console.error(err.message);
    const status = err.status || 500;
    res.status(status).render('error', {
        message: status === 500 ? 'Произошла внутренняя ошибка приложения.' : err.message
    });
};