const express = require('express');
const router = express.Router();
const {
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
} = require('../controllers/orderController');
const { auth, requireRole } = require('../middleware/auth');

// Клиентские маршруты
router.post('/', auth, requireRole(['client']), createOrder);
router.get('/my-orders', auth, requireRole(['client']), getClientOrders);
router.post('/:orderId/confirm', auth, requireRole(['client']), confirmOrder);
router.post('/:orderId/rate', auth, requireRole(['client']), rateOrder);
router.post('/:orderId/cancel-by-client', auth, requireRole(['client']), cancelOrderByClient);
// Добавить после существующих маршрутов
router.post('/one-time', auth, requireRole(['client']), createOneTimeOrder);

// Курьерские маршруты
router.get('/available', auth, requireRole(['courier']), getAvailableOrders);
router.post('/:orderId/assign', auth, requireRole(['courier']), assignCourier);
router.post('/:orderId/start', auth, requireRole(['courier']), startOrder);
router.post('/:orderId/complete', auth, requireRole(['courier']), completeOrderByCourier);

// Админские маршруты
router.get('/', auth, requireRole(['admin']), getAllOrders);

module.exports = router;