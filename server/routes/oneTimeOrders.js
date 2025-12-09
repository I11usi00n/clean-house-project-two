const express = require('express');
const router = express.Router();
const Order = require('../models/Order');
const { auth, requireRole } = require('../middleware/auth');

// Создание разового заказа
router.post('/', auth, requireRole(['client']), async (req, res) => {
    try {
        const { address, phone, preferredDate, preferredTime, notes, paymentMethod } = req.body;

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
            status: 'pending'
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
});

module.exports = router;