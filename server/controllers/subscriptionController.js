const Subscription = require('../models/Subscription');
const User = require('../models/User');
const { validationResult } = require('express-validator');

// Создать подписку
const createSubscription = async (req, res) => {
    try {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({ errors: errors.array() });
        }

        const { name, description, price, duration, features, isActive, ordersLimit, period } = req.body;

        const subscription = new Subscription({
            name,
            description,
            price,
            duration,
            features,
            ordersLimit,
            period,
            isActive: isActive !== undefined ? isActive : true
        });

        await subscription.save();

        res.status(201).json({
            message: 'Подписка успешно создана',
            subscription
        });
    } catch (error) {
        console.error('Ошибка создания подписки:', error);
        res.status(500).json({ message: 'Ошибка сервера при создании подписки' });
    }
};

// Получить все подписки
const getSubscriptions = async (req, res) => {
    try {
        const subscriptions = await Subscription.find().sort({ price: 1 });
        res.json(subscriptions);
    } catch (error) {
        console.error('Ошибка получения подписок:', error);
        res.status(500).json({ message: 'Ошибка сервера' });
    }
};

// Обновить подписку
const updateSubscription = async (req, res) => {
    try {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({ errors: errors.array() });
        }

        const subscription = await Subscription.findByIdAndUpdate(
            req.params.id,
            req.body,
            { new: true, runValidators: true }
        );

        if (!subscription) {
            return res.status(404).json({ message: 'Подписка не найдена' });
        }

        res.json({
            message: 'Подписка успешно обновлена',
            subscription
        });
    } catch (error) {
        console.error('Ошибка обновления подписки:', error);
        res.status(500).json({ message: 'Ошибка сервера' });
    }
};

// Удалить подписку
const deleteSubscription = async (req, res) => {
    try {
        const subscription = await Subscription.findByIdAndDelete(req.params.id);

        if (!subscription) {
            return res.status(404).json({ message: 'Подписка не найдена' });
        }

        res.json({ message: 'Подписка успешно удалена' });
    } catch (error) {
        console.error('Ошибка удаления подписки:', error);
        res.status(500).json({ message: 'Ошибка сервера' });
    }
};

// Покупка подписки
const purchaseSubscription = async (req, res) => {
    try {
        const { subscriptionId, cardDetails } = req.body;

        // Находим подписку
        const subscription = await Subscription.findById(subscriptionId);
        if (!subscription || !subscription.isActive) {
            return res.status(404).json({ message: 'Подписка не найдена или неактивна' });
        }

        // Здесь должна быть реальная логика обработки платежа
        // Для демонстрации просто симулируем успешный платеж
        console.log('Обработка платежа:', cardDetails);

        // Рассчитываем дату истечения подписки
        const purchasedAt = new Date();
        const expiresAt = new Date();
        expiresAt.setDate(expiresAt.getDate() + subscription.duration);

        // Обновляем пользователя
        const user = await User.findById(req.user._id);
        user.activeSubscription = {
            subscription: subscriptionId,
            purchasedAt: purchasedAt,
            expiresAt: expiresAt,
            ordersUsed: 0 // Сбрасываем счетчик заказов при новой подписке
        };

        await user.save();

        res.json({
            message: 'Подписка успешно приобретена!',
            subscription: user.activeSubscription
        });
    } catch (error) {
        console.error('Ошибка покупки подписки:', error);
        res.status(500).json({ message: 'Ошибка сервера при покупке подписки' });
    }
};

// В функции canCreateOrder:
const canCreateOrder = async (req, res) => {
    try {
        const user = await User.findById(req.user._id).populate('activeSubscription.subscription');

        if (!user.activeSubscription || !user.activeSubscription.subscription) {
            return res.json({ canCreate: false, reason: 'У вас нет активной подписки' });
        }

        const activeSub = user.activeSubscription;

        // Проверяем не истекла ли подписка
        if (new Date() > activeSub.expiresAt) {
            return res.json({ canCreate: false, reason: 'Ваша подписка истекла' });
        }

        // Для Президентской подписки - 100 заказов в день
        if (activeSub.subscription.name === 'Президентская') {
            if (activeSub.ordersUsed >= activeSub.subscription.ordersLimit) {
                return res.json({
                    canCreate: false,
                    reason: `Лимит заказов исчерпан (${activeSub.subscription.ordersLimit} в день)`
                });
            }
            return res.json({ canCreate: true });
        }

        // Проверяем лимит заказов для других подписок
        if (activeSub.ordersUsed >= activeSub.subscription.ordersLimit) {
            return res.json({
                canCreate: false,
                reason: `Лимит заказов исчерпан (${activeSub.subscription.ordersLimit} в ${getPeriodText(activeSub.subscription.period)})`
            });
        }

        return res.json({ canCreate: true });
    } catch (error) {
        console.error('Ошибка проверки подписки:', error);
        res.status(500).json({ message: 'Ошибка сервера' });
    }
};

const getPeriodText = (period) => {
    switch (period) {
        case 'day': return 'день';
        case 'week': return 'неделю';
        case 'month': return 'месяц';
        case 'unlimited': return 'без ограничений';
        default: return 'период';
    }
};

module.exports = {
    createSubscription,
    getSubscriptions,
    updateSubscription,
    deleteSubscription,
    purchaseSubscription,
    canCreateOrder
};