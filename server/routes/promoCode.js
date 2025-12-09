const express = require('express');
const router = express.Router();
const PromoCode = require('../models/PromoCode');
const { auth, requireRole } = require('../middleware/auth');

// Создание промокода
router.post('/', auth, requireRole(['admin']), async (req, res) => {
    try {
        const { code, discount, type, client, reason, order, expiresAt } = req.body;

        const promoCode = new PromoCode({
            code,
            discount,
            type,
            client,
            reason,
            order,
            expiresAt: new Date(expiresAt)
        });

        await promoCode.save();

        res.status(201).json({
            message: 'Промокод успешно создан',
            promoCode
        });
    } catch (error) {
        console.error('Ошибка создания промокода:', error);
        res.status(500).json({ message: 'Ошибка сервера' });
    }
});

// Использование промокода
router.post('/use', auth, requireRole(['client']), async (req, res) => {
    try {
        const { code } = req.body;
        
        const promoCode = await PromoCode.findOne({ 
            code, 
            client: req.user._id,
            used: false,
            expiresAt: { $gt: new Date() }
        });

        if (!promoCode) {
            return res.status(400).json({ message: 'Промокод не найден или истек' });
        }

        promoCode.used = true;
        promoCode.usedAt = new Date();
        await promoCode.save();

        res.json({
            message: 'Промокод успешно применен',
            discount: promoCode.discount,
            type: promoCode.type
        });
    } catch (error) {
        console.error('Ошибка использования промокода:', error);
        res.status(500).json({ message: 'Ошибка сервера' });
    }
});

// Получить промокоды пользователя
router.get('/my-codes', auth, requireRole(['client']), async (req, res) => {
    try {
        const promoCodes = await PromoCode.find({
            client: req.user._id,
            expiresAt: { $gt: new Date() },
            used: false
        }).sort({ createdAt: -1 });

        res.json(promoCodes);
    } catch (error) {
        console.error('Ошибка получения промокодов:', error);
        res.status(500).json({ message: 'Ошибка сервера' });
    }
});

module.exports = router;