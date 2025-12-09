const Order = require('../models/Order');

const createOneTimeOrder = async (req, res) => {
    try {
        const { address, phone, preferredDate, preferredTime, notes, paymentMethod } = req.body;

        // Расчет времени выполнения (примерно 1-2 часа на заказ)
        const estimatedStartTime = new Date(`${preferredDate}T${preferredTime}`);
        const estimatedEndTime = new Date(estimatedStartTime);
        estimatedEndTime.setHours(estimatedEndTime.getHours() + 2);

        const order = new Order({
            client: req.user._id,
            address,
            phone,
            preferredDate,
            preferredTime,
            notes,
            paymentMethod,
            type: 'one_time',
            price: 5,
            status: 'pending',
            estimatedStartTime,
            estimatedEndTime
        });

        await order.save();
        await order.populate('client', 'profile email');

        res.status(201).json({
            message: 'Разовый заказ успешно создан',
            order
        });
    } catch (error) {
        console.error('Ошибка создания разового заказа:', error);
        res.status(500).json({ message: 'Ошибка сервера' });
    }
};

module.exports = {
    createOneTimeOrder
};