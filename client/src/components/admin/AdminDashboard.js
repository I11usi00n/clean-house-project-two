import React from 'react';

const AdminDashboard = ({ stats, onCreateSubscription, onViewOrders, onViewReports }) => {
  return (
    <div>
      <h3>Общая статистика</h3>
      
      {stats ? (
        <div className="stats-grid">
          <div className="stat-card">
            <span className="stat-number">{stats.total}</span>
            <span className="stat-label">Всего пользователей</span>
          </div>
          <div className="stat-card">
            <span className="stat-number">{stats.active}</span>
            <span className="stat-label">Активных</span>
          </div>
          <div className="stat-card">
            <span className="stat-number">{stats.byRole?.find(r => r._id === 'client')?.count || 0}</span>
            <span className="stat-label">Клиентов</span>
          </div>
          <div className="stat-card">
            <span className="stat-number">{stats.byRole?.find(r => r._id === 'courier')?.count || 0}</span>
            <span className="stat-label">Курьеров</span>
          </div>
        </div>
      ) : (
        <p>Загрузка статистики...</p>
      )}

      <div className="panel-grid">
        <div className="panel-card">
          <h4>Быстрые действия</h4>
          <button 
            className="btn btn-primary" 
            style={{ marginBottom: '0.5rem', width: '100%' }}
            onClick={onCreateSubscription}
          >
            ➕ Добавить подписку
          </button>
          <button 
            className="btn btn-outline-blue" 
            style={{ marginBottom: '0.5rem', width: '100%' }}
            onClick={onViewOrders}
          >
            📦 Управление заказами
          </button>
          <button 
            className="btn btn-outline-blue" 
            style={{ width: '100%' }}
            onClick={onViewReports}
          >
            📊 Просмотреть отчеты
          </button>
        </div>
        
        <div className="panel-card">
          <h4>Системная информация</h4>
          <p><strong>Статус:</strong> 🟢 Система работает нормально</p>
          <p><strong>База данных:</strong> 🟢 Подключена</p>
          <p><strong>Последнее обновление:</strong> {new Date().toLocaleString()}</p>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;