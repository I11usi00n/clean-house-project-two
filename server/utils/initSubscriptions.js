const Subscription = require('../models/Subscription');

const initSubscriptions = async () => {
  try {
    const subscriptions = await Subscription.find();
    
    if (subscriptions.length === 0) {
      const defaultSubscriptions = [
        {
          name: 'Базовая',
          description: 'Идеально для occasional использования',
          price: 9.99,
          duration: 30,
          ordersLimit: 1,
          period: 'week',
          features: [
            { name: '1 вывоз в неделю', included: true },
            { name: 'Базовая сортировка', included: true },
            { name: 'Эко-пакеты', included: false },
            { name: 'Приоритетная служба', included: false }
          ]
        },
        {
          name: 'Премиум',
          description: 'Для регулярного использования',
          price: 29.99,
          duration: 30,
          ordersLimit: 20,
          period: 'month',
          features: [
            { name: 'До 20 вывозов в месяц', included: true },
            { name: 'Расширенная сортировка', included: true },
            { name: 'Эко-пакеты', included: true },
            { name: 'Приоритетная служба', included: false }
          ]
        },
        {
          name: 'Президентская',
          description: 'Неограниченные возможности',
          price: 99.99,
          duration: 30,
          ordersLimit: 999,
          period: 'unlimited',
          features: [
            { name: 'Неограниченное количество вывозов', included: true },
            { name: 'Полная сортировка', included: true },
            { name: 'Премиум эко-пакеты', included: true },
            { name: 'Высший приоритет', included: true }
          ]
        }
      ];

      await Subscription.insertMany(defaultSubscriptions);
      console.log('✅ Предустановленные подписки созданы');
    } else {
      console.log('✅ Подписки уже существуют');
    }
  } catch (error) {
    console.error('❌ Ошибка создания подписок:', error);
  }
};

module.exports = initSubscriptions;