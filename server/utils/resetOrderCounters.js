const User = require('../models/User');
const Subscription = require('../models/Subscription');

const resetOrderCounters = async () => {
  try {
    console.log('🔄 Проверка сброса счетчиков заказов...');
    
    const users = await User.find({
      'activeSubscription.subscription': { $exists: true },
      'activeSubscription.ordersUsed': { $gt: 0 }
    }).populate('activeSubscription.subscription');

    let resetCount = 0;

    for (const user of users) {
      const activeSub = user.activeSubscription;
      
      if (!activeSub || !activeSub.subscription) continue;

      const now = new Date();
      const lastReset = activeSub.purchasedAt;
      
      // Проверяем нужно ли сбросить счетчик в зависимости от периода подписки
      let shouldReset = false;
      
      switch (activeSub.subscription.period) {
        case 'day':
          // Сбрасываем каждый день
          shouldReset = now.getDate() !== lastReset.getDate() || 
                       now.getMonth() !== lastReset.getMonth() || 
                       now.getFullYear() !== lastReset.getFullYear();
          break;
        
        case 'week':
          // Сбрасываем каждую неделю (7 дней)
          const weekDiff = Math.floor((now - lastReset) / (7 * 24 * 60 * 60 * 1000));
          shouldReset = weekDiff >= 1;
          break;
        
        case 'month':
          // Сбрасываем каждый месяц
          shouldReset = now.getMonth() !== lastReset.getMonth() || 
                       now.getFullYear() !== lastReset.getFullYear();
          break;
        
        case 'unlimited':
          // Без ограничений - не сбрасываем
          shouldReset = false;
          break;
      }

      if (shouldReset) {
        user.activeSubscription.ordersUsed = 0;
        user.activeSubscription.purchasedAt = now; // Обновляем дату "покупки" для нового периода
        await user.save();
        resetCount++;
        console.log(`✅ Сброшен счетчик заказов для пользователя ${user.email}`);
      }
    }

    console.log(`🎯 Сброшены счетчики для ${resetCount} пользователей`);
  } catch (error) {
    console.error('❌ Ошибка сброса счетчиков заказов:', error);
  }
};

// Запускаем каждые 24 часа
setInterval(resetOrderCounters, 24 * 60 * 60 * 1000);

// Запускаем сразу при старте
resetOrderCounters();

module.exports = resetOrderCounters;