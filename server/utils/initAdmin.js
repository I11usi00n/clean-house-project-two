const User = require('../models/User');

const initAdmin = async () => {
    try {
        // Проверяем, есть ли уже администратор
        const adminExists = await User.findOne({ role: 'admin' });

        if (!adminExists) {
            // Создаем администратора по умолчанию
            const admin = new User({
                email: 'admin@cleanhouse.by',
                password: 'admin123',
                role: 'admin',
                profile: {
                    firstName: 'Администратор',
                    lastName: 'Системы',
                    phone: '+375291234567'
                },
                registrationType: 'admin_created'
            });

            await admin.save();
            console.log('✅ Администратор создан: admin@cleanhouse.by / admin123');
        } else {
            console.log('✅ Администратор уже существует');
        }
    } catch (error) {
        console.error('❌ Ошибка создания администратора:', error);
    }
};

module.exports = initAdmin;