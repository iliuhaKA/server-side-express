require('dotenv').config();

const { sequelize, Teacher, Course } = require('../models');

const teachersData = [
    {
        name: 'Visnevskaia Vlada',
        email: 'vlada.visnevskaia@example.com',
        department: 'Informatics',
        academicDegree: 'Не указана'
    },
    {
        name: 'Nartea Nichita',
        email: 'nichita.nartea@example.com',
        department: 'Informatics',
        academicDegree: 'Не указана'
    },
    {
        name: 'Gheorge Latul',
        email: 'gheorge.latul@example.com',
        department: 'Computer Science',
        academicDegree: 'Не указана'
    },
    {
        name: 'Visnevskii Boris',
        email: 'boris.visnevskii@example.com',
        department: 'Design',
        academicDegree: 'Не указана'
    },
    {
        name: 'Croitor Mihail',
        email: 'mihail.croitor@example.com',
        department: 'Computer Science',
        academicDegree: 'Не указана'
    },
    {
        name: 'Verlan & Solovei',
        email: 'verlan.solovei@example.com',
        department: 'Mathematics',
        academicDegree: 'Не указана'
    }
];

const coursesData = [
    {
        title: 'Server-side Programming',
        credits: 4,
        semester: 1,
        description: 'Development of server-side applications using Node.js',
        teacherEmail: 'vlada.visnevskaia@example.com'
    },
    {
        title: 'PHP Development',
        credits: 5,
        semester: 1,
        description: 'Development of server-side applications using PHP',
        teacherEmail: 'nichita.nartea@example.com'
    },
    {
        title: 'Java',
        credits: 5,
        semester: 2,
        description: 'Development using Java',
        teacherEmail: 'gheorge.latul@example.com'
    },
    {
        title: 'Figma',
        credits: 3,
        semester: 3,
        description: 'Some designs in Figma',
        teacherEmail: 'boris.visnevskii@example.com'
    },
    {
        title: 'Dev-Ops',
        credits: 6,
        semester: 4,
        description: 'Publishing any sites on servers using containers',
        teacherEmail: 'mihail.croitor@example.com'
    },
    {
        title: 'Mathematics',
        credits: 8,
        semester: 5,
        description: 'All high mathematics',
        teacherEmail: 'verlan.solovei@example.com'
    }
];

async function seed() {
    try {
        await sequelize.authenticate();
        await sequelize.sync();

        await sequelize.transaction(async transaction => {
            const teachersByEmail = new Map();

            for (const teacherData of teachersData) {
                const [teacher] = await Teacher.findOrCreate({
                    where: { email: teacherData.email },
                    defaults: teacherData,
                    transaction
                });

                teachersByEmail.set(teacherData.email, teacher);
            }

            for (const { teacherEmail, ...courseData } of coursesData) {
                const teacher = teachersByEmail.get(teacherEmail);

                if (!teacher) {
                    throw new Error(`Преподаватель с email ${teacherEmail} не найден`);
                }

                await Course.findOrCreate({
                    where: { title: courseData.title },
                    defaults: {
                        ...courseData,
                        teacherId: teacher.id
                    },
                    transaction
                });
            }
        });

        console.log('Начальные данные добавлены.');
    } catch (error) {
        console.error('Ошибка заполнения базы данных:', error.message);
        process.exitCode = 1;
    } finally {
        await sequelize.close();
    }
}

seed();