const Order = require('../models/Order');
const User = require('../models/User');
const { validationResult } = require('express-validator');

const createOrder = async (req, res) => {
    try {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({ errors: errors.array() });
        }

        const user = await User.findById(req.user._id).populate('activeSubscription.subscription');
        if (!user.activeSubscription || !user.activeSubscription.subscription) {
            return res.status(400).json({ message: 'Для создания заказа необходима активная подписка' });
        }

        if (new Date() > user.activeSubscription.expiresAt) {
            return res.status(400).json({ message: 'Ваша подписка истекла' });
        }

        const activeSub = user.activeSubscription;
        const subscription = activeSub.subscription;

        if (activeSub.ordersUsed >= subscription.ordersLimit) {
            return res.status(400).json({
                message: `Лимит заказов исчерпан. Доступно: ${subscription.ordersLimit} заказов в ${getPeriodText(subscription.period)}`
            });
        }

        const { address, phone, preferredTime, notes } = req.body;

        const order = new Order({
            client: req.user._id,
            address,
            phone,
            preferredTime,
            notes,
            subscription: subscription._id
        });

        await order.save();

        user.activeSubscription.ordersUsed += 1;
        await user.save();

        await order.populate('client', 'profile email');
        await order.populate('subscription');
        await order.populate('courier', 'profile');

        res.status(201).json({
            message: 'Заказ успешно создан',
            order
        });
    } catch (error) {
        console.error('Ошибка создания заказа:', error);
        res.status(500).json({ message: 'Ошибка сервера при создании заказа: ' + error.message });
    }
};

const confirmOrder = async (req, res) => {
    try {
        const { orderId } = req.params;

        const order = await Order.findById(orderId);
        if (!order) {
            return res.status(404).json({ message: 'Заказ не найден' });
        }

        if (order.client.toString() !== req.user._id.toString()) {
            return res.status(403).json({ message: 'Это не ваш заказ' });
        }

        if (order.status !== 'waiting_confirmation') {
            return res.status(400).json({ message: 'Заказ не ожидает подтверждения' });
        }

        order.status = 'completed';
        order.clientConfirmed = true;
        order.clientConfirmedAt = new Date();

        await order.save();

        res.json({
            message: 'Заказ подтвержден',
            order
        });
    } catch (error) {
        console.error('Ошибка подтверждения заказа:', error);
        res.status(500).json({ message: 'Ошибка сервера' });
    }
};

const rateOrder = async (req, res) => {
    try {
        const { orderId } = req.params;
        const { rating, comment } = req.body;

        const order = await Order.findById(orderId);
        if (!order) {
            return res.status(404).json({ message: 'Заказ не найден' });
        }

        if (order.client.toString() !== req.user._id.toString()) {
            return res.status(403).json({ message: 'Это не ваш заказ' });
        }

        if (order.status !== 'completed') {
            return res.status(400).json({ message: 'Можно оценить только завершенный заказ' });
        }

        order.clientRating = rating;
        order.clientComment = comment;

        await order.save();

        res.json({
            message: 'Оценка добавлена',
            order
        });
    } catch (error) {
        console.error('Ошибка оценки заказа:', error);
        res.status(500).json({ message: 'Ошибка сервера' });
    }
};

const completeOrderByCourier = async (req, res) => {
    try {
        const { orderId } = req.params;

        const order = await Order.findById(orderId);
        if (!order) {
            return res.status(404).json({ message: 'Заказ не найден' });
        }

        if (order.courier.toString() !== req.user._id.toString()) {
            return res.status(403).json({ message: 'Это не ваш заказ' });
        }

        order.status = 'waiting_confirmation';
        order.completedAt = new Date();
        order.actualEndTime = new Date();

        await order.save();

        res.json({
            message: 'Заказ завершен. Ожидается подтверждение клиента.',
            order
        });
    } catch (error) {
        console.error('Ошибка завершения заказа:', error);
        res.status(500).json({ message: 'Ошибка сервера' });
    }
};

const getClientOrders = async (req, res) => {
    try {
        const orders = await Order.find({ client: req.user._id })
            .populate('courier', 'profile')
            .populate('subscription')
            .sort({ createdAt: -1 });

        res.json(orders);
    } catch (error) {
        console.error('Ошибка получения заказов:', error);
        res.status(500).json({ message: 'Ошибка сервера' });
    }
};

const getAllOrders = async (req, res) => {
    try {
        const { status } = req.query;
        let filter = {};

        if (status && status !== 'all') {
            filter.status = status;
        }

        const orders = await Order.find(filter)
            .populate('client', 'profile email')
            .populate('courier', 'profile email')
            .populate('subscription', 'name price')
            .sort({ createdAt: -1 });

        // Преобразуем в обычные объекты и добавляем безопасные значения
        const safeOrders = orders.map(order => {
            const orderObj = order.toObject ? order.toObject() : order;

            return {
                ...orderObj,
                client: orderObj.client || {
                    profile: { firstName: 'Неизвестный', lastName: 'клиент' },
                    email: 'Не указан'
                },
                courier: orderObj.courier || null,
                address: orderObj.address || { street: 'Не указан', city: 'Не указан' },
                phone: orderObj.phone || 'Не указан',
                preferredTime: orderObj.preferredTime || 'Не указано'
            };
        });

        res.json(safeOrders);
    } catch (error) {
        console.error('Ошибка получения заказов:', error);
        res.status(500).json({ message: 'Ошибка сервера' });
    }
};

const getAvailableOrders = async (req, res) => {
    try {
        const orders = await Order.find({
            status: { $in: ['pending', 'assigned', 'in_progress', 'waiting_confirmation'] }
        })
            .populate('client', 'profile address')
            .populate('courier', 'profile email')
            .populate('subscription', 'name')
            .sort({ createdAt: -1 });

        res.json(orders);
    } catch (error) {
        console.error('Ошибка получения заказов:', error);
        res.status(500).json({ message: 'Ошибка сервера' });
    }
};

const assignCourier = async (req, res) => {
    try {
        const { orderId } = req.params;

        const order = await Order.findById(orderId);
        if (!order) {
            return res.status(404).json({ message: 'Заказ не найден' });
        }

        order.courier = req.user._id;
        order.status = 'assigned';
        order.assignedAt = new Date();

        await order.save();
        await order.populate('courier', 'profile');
        await order.populate('client', 'profile address');

        res.json({
            message: 'Заказ назначен вам',
            order
        });
    } catch (error) {
        console.error('Ошибка назначения заказа:', error);
        res.status(500).json({ message: 'Ошибка сервера' });
    }
};

const startOrder = async (req, res) => {
    try {
        const { orderId } = req.params;

        const order = await Order.findById(orderId);
        if (!order) {
            return res.status(404).json({ message: 'Заказ не найден' });
        }

        if (order.courier.toString() !== req.user._id.toString()) {
            return res.status(403).json({ message: 'Это не ваш заказ' });
        }

        order.status = 'in_progress';
        order.startedAt = new Date();
        order.actualStartTime = new Date();

        await order.save();

        res.json({
            message: 'Заказ начат',
            order
        });
    } catch (error) {
        console.error('Ошибка начала заказа:', error);
        res.status(500).json({ message: 'Ошибка сервера' });
    }
};

const cancelOrderByClient = async (req, res) => {
    try {
        const { orderId } = req.params;

        const order = await Order.findById(orderId);
        if (!order) {
            return res.status(404).json({ message: 'Заказ не найден' });
        }

        if (order.client.toString() !== req.user._id.toString()) {
            return res.status(403).json({ message: 'Это не ваш заказ' });
        }

        if (order.status !== 'pending') {
            return res.status(400).json({ message: 'Нельзя отменить заказ, который уже взят курьером' });
        }

        const user = await User.findById(req.user._id);
        if (user.activeSubscription && user.activeSubscription.ordersUsed > 0) {
            user.activeSubscription.ordersUsed -= 1;
            await user.save();
        }

        order.status = 'cancelled';
        order.cancelledAt = new Date();

        await order.save();

        res.json({
            message: 'Заказ успешно отменен',
            order
        });
    } catch (error) {
        console.error('Ошибка отмены заказа:', error);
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

// Добавить после существующих методов
const createOneTimeOrder = async (req, res) => {
    try {
        const {
            address,
            phone,
            preferredTime,
            preferredDate,
            notes,
            paymentMethod
        } = req.body;

        const order = new Order({
            client: req.user._id,
            address,
            phone,
            preferredTime,
            preferredDate: preferredDate ? new Date(preferredDate) : null,
            notes,
            type: 'one_time',
            price: 10, // Базовая цена разового заказа
            paymentMethod: paymentMethod || 'card',
            status: 'pending'
        });

        await order.save();
        await order.populate('client', 'profile email');

        res.status(201).json(order);
    } catch (error) {
        console.error('Ошибка создания разового заказа:', error);
        res.status(500).json({ message: 'Ошибка сервера' });
    }
};

module.exports = {
    createOrder,
    getClientOrders,
    getAllOrders,
    getAvailableOrders,
    assignCourier,
    startOrder,
    completeOrderByCourier,
    rateOrder,
    confirmOrder,
    cancelOrderByClient,
    createOneTimeOrder
};