const express = require('express');
const router = express.Router();
const {
    createSubscription,
    getSubscriptions,
    updateSubscription,
    deleteSubscription,
    purchaseSubscription,
    canCreateOrder
} = require('../controllers/subscriptionController');
const { auth, requireRole } = require('../middleware/auth');

router.post('/', auth, requireRole(['admin']), createSubscription);
router.get('/', getSubscriptions);
router.put('/:id', auth, requireRole(['admin']), updateSubscription);
router.delete('/:id', auth, requireRole(['admin']), deleteSubscription);

// Новые маршруты
router.post('/purchase', auth, requireRole(['client']), purchaseSubscription);
router.get('/can-create-order', auth, requireRole(['client']), canCreateOrder);

module.exports = router;