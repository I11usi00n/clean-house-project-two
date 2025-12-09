const User = require('../models/User');
const jwt = require('jsonwebtoken');
const { validationResult } = require('express-validator');

const generateToken = (userId) => {
  return jwt.sign({ userId }, process.env.JWT_SECRET, { expiresIn: '30d' });
};

// Регистрация клиента
const registerClient = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { email, password, firstName, lastName, phone, address } = req.body;

    // Проверяем, существует ли пользователь
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ message: 'Пользователь с таким email уже существует' });
    }

    // Создаем пользователя
    const user = new User({
      email,
      password,
      role: 'client',
      profile: { firstName, lastName, phone },
      address,
      registrationType: 'self'
    });

    await user.save();

    // Генерируем токен
    const token = generateToken(user._id);

    res.status(201).json({
      message: 'Пользователь успешно зарегистрирован',
      token,
      user: user.toJSON()
    });
  } catch (error) {
    console.error('Ошибка регистрации:', error);
    res.status(500).json({ message: 'Ошибка сервера при регистрации' });
  }
};

// Регистрация курьера (публичная)
const registerCourier = async (req, res) => {
    try {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({ errors: errors.array() });
        }

        const { email, password, firstName, lastName, phone } = req.body;

        const existingUser = await User.findOne({ email });
        if (existingUser) {
            return res.status(400).json({ message: 'Пользователь с таким email уже существует' });
        }

        const user = new User({
            email,
            password,
            role: 'courier',
            profile: { firstName, lastName, phone },
            registrationType: 'self'
        });

        await user.save();

        // Генерируем токен для автоматического входа
        const token = generateToken(user._id);

        res.status(201).json({
            message: 'Курьер успешно зарегистрирован',
            token,
            user: user.toJSON()
        });
    } catch (error) {
        console.error('Ошибка регистрации курьера:', error);
        res.status(500).json({ message: 'Ошибка сервера при регистрации курьера' });
    }
};

// Вход в систему
const login = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { email, password } = req.body;

    // Находим пользователя
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(400).json({ message: 'Неверный email или пароль' });
    }

    // Проверяем пароль
    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      return res.status(400).json({ message: 'Неверный email или пароль' });
    }

    // Генерируем токен
    const token = generateToken(user._id);

    res.json({
      message: 'Вход выполнен успешно',
      token,
      user: user.toJSON()
    });
  } catch (error) {
    console.error('Ошибка входа:', error);
    res.status(500).json({ message: 'Ошибка сервера при входе' });
  }
};

// Получение текущего пользователя
const getMe = async (req, res) => {
  try {
    res.json({ user: req.user.toJSON() });
  } catch (error) {
    console.error('Ошибка получения пользователя:', error);
    res.status(500).json({ message: 'Ошибка сервера' });
  }
};

module.exports = {
  registerClient,
  registerCourier,
  login,
  getMe
};