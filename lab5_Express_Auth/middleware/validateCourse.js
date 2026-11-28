const { Teacher } = require('../models');

module.exports = async (req, res, next) => {
    const {title, teacherId, credits, semester, description} = req.body;
    const errors = [];
    const numericCredits = Number(credits);
    const numericSemester = Number(semester);

    if (!title || !title.trim()) errors.push('Название дисциплины обязательно');
    if (!teacherId || !Number.isInteger(Number(teacherId))) errors.push('Выберите преподавателя');
    if (!Number.isFinite(numericCredits) || numericCredits <= 0) {
        errors.push('Количество кредитов должно быть положительным числом');
    }
    if (!Number.isInteger(numericSemester) || numericSemester < 1 || numericSemester > 8) {
        errors.push('Семестр должен находиться в диапазоне от 1 до 8');
    }
    if (!description || !description.trim()) errors.push('Описание обязательно');

    if (errors.length > 0) {
        const course = {
            title: title || '',
            credits: credits || '',
            semester: semester || '',
            description: description || '',
            teacherId: teacherId || ''
        };
        const teachers = await Teacher.findAll({ order: [['name', 'ASC']] });
        const isEdit = req.path.endsWith('/edit') && req.params.id;
        return res.status(400).render(
            isEdit ? 'courses/edit' : 'courses/create',
            {course, teachers, errors}
        );
    }

    next();
};