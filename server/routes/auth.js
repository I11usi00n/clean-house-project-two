const express = require('express');
const router = express.Router();
const {
    registerClient,
    registerCourier,
    login,
    getMe
} = require('../controllers/authController');
const {
    registerValidation,
    loginValidation,
    courierValidation
} = require('../middleware/validators');
const { auth, requireRole } = require('../middleware/auth');

// Публичные маршруты
router.post('/register/client', registerValidation, registerClient);
router.post('/register/courier', registerValidation, registerCourier);
router.post('/login', loginValidation, login);

// Защищенные маршруты
router.get('/me', auth, getMe);

module.exports = router;