require('dotenv').config();
const bcrypt = require('bcrypt');
const sequelize = require('./config/database');
const { User, Category, Product } = require('./models');

async function seed() {
    await sequelize.authenticate();
    await sequelize.sync();

    const password = await bcrypt.hash('Admin123', 10);
    await User.findOrCreate({
        where: { email: 'admin@store.local' },
        defaults: { name: 'Администратор', email: 'admin@store.local', password, role: 'admin' }
    });

    const categories = await Promise.all([
        Category.findOrCreate({ where: { name: 'Электроника' }, defaults: { name: 'Электроника', description: 'Компьютеры и электронные устройства', position: 1 } }),
        Category.findOrCreate({ where: { name: 'Книги' }, defaults: { name: 'Книги', description: 'Книги и учебные издания', position: 2 } }),
        Category.findOrCreate({ where: { name: 'Спорт' }, defaults: { name: 'Спорт', description: 'Спортивные товары и аксессуары', position: 3 } })
    ]);

    const [electronics, books, sport] = categories.map(([category]) => category);
    await Promise.all([
        Product.findOrCreate({
            where: { name: 'Ноутбук Office Pro' },
            defaults: { name: 'Ноутбук Office Pro', description: 'Ноутбук для работы и учёбы', price: 999.99, stock: 12, brand: 'TechBrand', status: 'active', categoryId: electronics.id }
        }),
        Product.findOrCreate({
            where: { name: 'Программирование для начинающих' },
            defaults: { name: 'Программирование для начинающих', description: 'Практическое руководство по JavaScript', price: 29.50, stock: 40, brand: 'BookHouse', status: 'active', categoryId: books.id }
        }),
        Product.findOrCreate({
            where: { name: 'Йога-коврик Comfort' },
            defaults: { name: 'Йога-коврик Comfort', description: 'Противоскользящий коврик средней толщины', price: 45.00, stock: 25, brand: 'SportLife', status: 'active', categoryId: sport.id }
        })
    ]);

    console.log('Seed completed');
    console.log('Admin: admin@store.local / Admin123');
    await sequelize.close();
}

seed().catch(error => {
    console.error(error);
    process.exitCode = 1;
});
