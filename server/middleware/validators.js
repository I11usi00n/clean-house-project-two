const { body } = require('express-validator');

const registerValidation = [
  body('email').isEmail().withMessage('Введите корректный email'),
  body('password').isLength({ min: 6 }).withMessage('Пароль должен быть не менее 6 символов'),
  body('firstName').notEmpty().withMessage('Имя обязательно'),
  body('lastName').notEmpty().withMessage('Фамилия обязательна'),
  body('phone').notEmpty().withMessage('Телефон обязателен')
];

const loginValidation = [
  body('email').isEmail().withMessage('Введите корректный email'),
  body('password').exists().withMessage('Пароль обязателен')
];

const courierValidation = [
  body('email').isEmail().withMessage('Введите корректный email'),
  body('password').isLength({ min: 6 }).withMessage('Пароль должен быть не менее 6 символов'),
  body('firstName').notEmpty().withMessage('Имя обязательно'),
  body('lastName').notEmpty().withMessage('Фамилия обязательна'),
  body('phone').notEmpty().withMessage('Телефон обязателен')
];

module.exports = {
  registerValidation,
  loginValidation,
  courierValidation
};