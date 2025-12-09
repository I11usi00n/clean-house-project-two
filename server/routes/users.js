const express = require('express');
const router = express.Router();
const {
  getUsers,
  getUserById,
  updateUser,
  deleteUser,
  getUserStats
} = require('../controllers/userController');
const { auth, requireRole } = require('../middleware/auth');

router.get('/', auth, requireRole(['admin']), getUsers);
router.get('/stats', auth, requireRole(['admin']), getUserStats);
router.get('/:id', auth, requireRole(['admin']), getUserById);
router.put('/:id', auth, requireRole(['admin']), updateUser);
router.delete('/:id', auth, requireRole(['admin']), deleteUser);
router.get('/me', auth, async (req, res) => {
    try {
        const user = await User.findById(req.user._id)
            .populate('activeSubscription.subscription')
            .select('-password');
        res.json(user);
    } catch (error) {
        console.error('Ошибка получения данных пользователя:', error);
        res.status(500).json({ message: 'Ошибка сервера' });
    }
});

// Получить данные текущего пользователя с полной информацией о подписке
router.get('/me-with-subscription', auth, async (req, res) => {
    try {
        const user = await User.findById(req.user._id)
            .populate('activeSubscription.subscription')
            .select('-password');

        console.log('Данные пользователя с подпиской:', user);

        if (!user) {
            return res.status(404).json({ message: 'Пользователь не найден' });
        }

        res.json(user);
    } catch (error) {
        console.error('Ошибка получения данных пользователя:', error);
        res.status(500).json({ message: 'Ошибка сервера' });
    }
});

module.exports = router;