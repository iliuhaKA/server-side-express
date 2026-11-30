require('dotenv').config();
const bcrypt = require('bcrypt');
const sequelize = require('./config/database');
const { User, Agent, Property } = require('./models');

async function seed() {
    await sequelize.authenticate();
    await sequelize.sync();

    const password = await bcrypt.hash('Admin123', 10);
    await User.findOrCreate({
        where: { email: 'admin@agency.local' },
        defaults: { name: 'Администратор', email: 'admin@agency.local', password, role: 'admin' }
    });

    const agents = await Promise.all([
        Agent.findOrCreate({
            where: { email: 'ana.ionescu@agency.local' },
            defaults: { name: 'Ана Ионеску', email: 'ana.ionescu@agency.local', phone: '+373 60 111 222', specialization: 'Жилая недвижимость', experienceYears: 7, isActive: true }
        }),
        Agent.findOrCreate({
            where: { email: 'mihai.popa@agency.local' },
            defaults: { name: 'Михай Попа', email: 'mihai.popa@agency.local', phone: '+373 60 333 444', specialization: 'Коммерческая недвижимость', experienceYears: 11, isActive: true }
        })
    ]);

    const [residentialAgent, commercialAgent] = agents.map(([agent]) => agent);
    await Promise.all([
        Property.findOrCreate({
            where: { title: 'Светлая квартира в центре' },
            defaults: { title: 'Светлая квартира в центре', address: 'Кишинёв, бул. Штефан чел Маре, 64', description: 'Трёхкомнатная квартира рядом с парком и общественным транспортом.', price: 145000, area: 82.5, rooms: 3, propertyType: 'apartment', status: 'available', agentId: residentialAgent.id }
        }),
        Property.findOrCreate({
            where: { title: 'Семейный дом с садом' },
            defaults: { title: 'Семейный дом с садом', address: 'Кодру, ул. Садовая, 18', description: 'Отдельный дом с благоустроенным участком и парковкой.', price: 235000, area: 164, rooms: 5, propertyType: 'house', status: 'reserved', agentId: residentialAgent.id }
        }),
        Property.findOrCreate({
            where: { title: 'Офисное помещение у делового центра' },
            defaults: { title: 'Офисное помещение у делового центра', address: 'Кишинёв, ул. Измаил, 12', description: 'Коммерческое помещение с отдельным входом и витринными окнами.', price: 198000, area: 110, rooms: 4, propertyType: 'commercial', status: 'available', agentId: commercialAgent.id }
        })
    ]);

    console.log('Seed completed');
    console.log('Admin: admin@agency.local / Admin123');
    await sequelize.close();
}

seed().catch(error => {
    console.error(error);
    process.exitCode = 1;
});
