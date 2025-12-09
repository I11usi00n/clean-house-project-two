import React, { useState, useEffect } from 'react';

const OrderManagement = () => {
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);
    const [statusFilter, setStatusFilter] = useState('all');
    const [selectedOrder, setSelectedOrder] = useState(null);

    useEffect(() => {
        fetchOrders();
    }, [statusFilter]);

    const fetchOrders = async () => {
        try {
            const token = localStorage.getItem('token');
            const url = statusFilter === 'all'
                ? 'http://localhost:5000/api/orders'
                : `http://localhost:5000/api/orders?status=${statusFilter}`;

            const response = await fetch(url, {
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            });

            if (response.ok) {
                const data = await response.json();
                setOrders(data);
            }
        } catch (error) {
            console.error('Ошибка загрузки заказов:', error);
        } finally {
            setLoading(false);
        }
    };

    const getStatusColor = (status) => {
        switch (status) {
            case 'completed': return '#27ae60';
            case 'in_progress': return '#3498db';
            case 'assigned': return '#f39c12';
            case 'pending': return '#95a5a6';
            case 'cancelled': return '#e74c3c';
            case 'waiting_confirmation': return '#f39c12';
            default: return '#95a5a6';
        }
    };

    const getStatusText = (status) => {
        switch (status) {
            case 'completed': return 'Выполнен';
            case 'in_progress': return 'В процессе';
            case 'assigned': return 'Назначен';
            case 'pending': return 'Ожидает';
            case 'cancelled': return 'Отменен';
            case 'waiting_confirmation': return 'Ожидает подтверждения';
            default: return status;
        }
    };

    const formatTime = (timeString) => {
        if (!timeString) return 'Не указано';
        return new Date(timeString).toLocaleString('ru-RU');
    };

    // Функция для безопасного получения имени клиента
    const getClientName = (order) => {
        if (!order.client || !order.client.profile) {
            return 'Клиент не найден';
        }
        return `${order.client.profile.firstName || ''} ${order.client.profile.lastName || ''}`.trim() || 'Неизвестный клиент';
    };

    // Функция для безопасного получения email клиента
    const getClientEmail = (order) => {
        if (!order.client) {
            return 'Email не указан';
        }
        return order.client.email || 'Email не указан';
    };

    // Функция для безопасного получения имени курьера
    const getCourierName = (order) => {
        if (!order.courier || !order.courier.profile) {
            return 'Не назначен';
        }
        return `${order.courier.profile.firstName || ''} ${order.courier.profile.lastName || ''}`.trim() || 'Курьер';
    };

    const OrderDetailsModal = ({ order, onClose }) => {
        if (!order) return null;

        return (
            <div className="modal-overlay">
                <div className="modal-content" style={{ maxWidth: '600px' }}>
                    <button className="modal-close" onClick={onClose}>✕</button>
                    <h3>Детали заказа #{order._id.slice(-6)}</h3>

                    <div className="panel-grid">
                        <div className="panel-card">
                            <h4>📋 Основная информация</h4>
                            <p><strong>Тип заказа:</strong> {order.type === 'one_time' ? 'Разовый' : 'По подписке'}</p>
                            <p><strong>Статус:</strong>
                                <span style={{
                                    color: getStatusColor(order.status),
                                    fontWeight: 'bold',
                                    marginLeft: '0.5rem'
                                }}>
                                    {getStatusText(order.status)}
                                </span>
                            </p>
                            <p><strong>Цена:</strong> {order.price || 0} BYN</p>
                            <p><strong>Способ оплаты:</strong> {order.paymentMethod === 'cash' ? 'Наличные' : 'Карта'}</p>
                        </div>

                        <div className="panel-card">
                            <h4>👤 Информация о клиенте</h4>
                            <p><strong>Имя:</strong> {getClientName(order)}</p>
                            <p><strong>Email:</strong> {getClientEmail(order)}</p>
                            <p><strong>Телефон:</strong> {order.phone || 'Не указан'}</p>
                        </div>

                        <div className="panel-card">
                            <h4>📍 Адрес и время</h4>
                            <p><strong>Адрес:</strong> {order.address.street}, {order.address.city}</p>
                            {order.address.zipCode && <p><strong>Индекс:</strong> {order.address.zipCode}</p>}
                            <p><strong>Предпочтительное время:</strong> {order.preferredTime}</p>
                            {order.preferredDate && <p><strong>Предпочтительная дата:</strong> {new Date(order.preferredDate).toLocaleDateString()}</p>}
                        </div>

                        {order.notes && (
                            <div className="panel-card">
                                <h4>📝 Примечания</h4>
                                <p>{order.notes}</p>
                            </div>
                        )}

                        <div className="panel-card">
                            <h4>⏱️ Время выполнения</h4>
                            <p><strong>Создан:</strong> {formatTime(order.createdAt)}</p>
                            {order.assignedAt && <p><strong>Назначен курьеру:</strong> {formatTime(order.assignedAt)}</p>}
                            {order.startedAt && <p><strong>Начат:</strong> {formatTime(order.startedAt)}</p>}
                            {order.completedAt && <p><strong>Завершен:</strong> {formatTime(order.completedAt)}</p>}
                            {order.clientConfirmedAt && <p><strong>Подтвержден клиентом:</strong> {formatTime(order.clientConfirmedAt)}</p>}
                        </div>

                        {order.courier && (
                            <div className="panel-card">
                                <h4>🚚 Курьер</h4>
                                <p><strong>Имя:</strong> {getCourierName(order)}</p>
                                {order.courier.profile && order.courier.profile.phone && (
                                    <p><strong>Телефон:</strong> {order.courier.profile.phone}</p>
                                )}
                                {order.courier.email && (
                                    <p><strong>Email:</strong> {order.courier.email}</p>
                                )}
                            </div>
                        )}

                        {order.clientRating && (
                            <div className="panel-card">
                                <h4>⭐ Оценка клиента</h4>
                                <p><strong>Оценка:</strong> {order.clientRating}/5</p>
                                {order.clientComment && <p><strong>Комментарий:</strong> {order.clientComment}</p>}
                            </div>
                        )}
                    </div>

                    <div className="action-buttons" style={{ marginTop: '1rem' }}>
                        <button className="btn btn-outline-blue" onClick={onClose}>
                            ❌ Закрыть
                        </button>
                    </div>
                </div>
            </div>
        );
    };

    if (loading) {
        return (
            <div style={{ textAlign: 'center', padding: '2rem' }}>
                Загрузка заказов...
            </div>
        );
    }

    return (
        <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                <h3>Управление заказами</h3>
                <select
                    value={statusFilter}
                    onChange={(e) => setStatusFilter(e.target.value)}
                    style={{ padding: '0.5rem', borderRadius: '4px', border: '1px solid #ddd' }}
                >
                    <option value="all">Все заказы</option>
                    <option value="pending">Ожидающие</option>
                    <option value="assigned">Назначенные</option>
                    <option value="in_progress">В процессе</option>
                    <option value="completed">Выполненные</option>
                    <option value="cancelled">Отмененные</option>
                    <option value="waiting_confirmation">Ожидают подтверждения</option>
                </select>
            </div>

            <div className="table-container">
                <table className="table">
                    <thead>
                        <tr>
                            <th>ID</th>
                            <th>Клиент</th>
                            <th>Адрес</th>
                            <th>Телефон</th>
                            <th>Время</th>
                            <th>Тип</th>
                            <th>Статус</th>
                            <th>Курьер</th>
                            <th>Оценка</th>
                            <th>Дата создания</th>
                            <th>Действия</th>
                        </tr>
                    </thead>
                    <tbody>
                        {orders.map(order => (
                            <tr key={order._id}>
                                <td>{order._id.slice(-6)}</td>
                                <td>
                                    {getClientName(order)}
                                    <br />
                                    <small style={{ color: '#7f8c8d' }}>{getClientEmail(order)}</small>
                                </td>
                                <td>{order.address.street}, {order.address.city}</td>
                                <td>{order.phone || 'Не указан'}</td>
                                <td>{order.preferredTime}</td>
                                <td>
                                    <span style={{
                                        padding: '0.25rem 0.5rem',
                                        borderRadius: '12px',
                                        fontSize: '0.8rem',
                                        background: order.type === 'one_time' ? '#3498db' : '#9b59b6',
                                        color: 'white'
                                    }}>
                                        {order.type === 'one_time' ? 'Разовый' : 'По подписке'}
                                    </span>
                                </td>
                                <td>
                                    <span style={{
                                        color: getStatusColor(order.status),
                                        fontWeight: 'bold'
                                    }}>
                                        {getStatusText(order.status)}
                                    </span>
                                </td>
                                <td>
                                    {getCourierName(order)}
                                </td>
                                <td>
                                    {order.clientRating ? (
                                        <div>
                                            <span style={{ color: '#f39c12' }}>{'⭐'.repeat(order.clientRating)}</span>
                                            <br />
                                            <small>{order.clientRating}/5</small>
                                        </div>
                                    ) : (
                                        'Нет оценки'
                                    )}
                                </td>
                                <td>{new Date(order.createdAt).toLocaleDateString()}</td>
                                <td>
                                    <button
                                        className="btn btn-outline-blue"
                                        onClick={() => setSelectedOrder(order)}
                                        style={{ marginBottom: '0.5rem' }}
                                    >
                                        👁️ Подробнее
                                    </button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            {orders.length === 0 && (
                <div style={{ textAlign: 'center', padding: '2rem', color: '#7f8c8d' }}>
                    Заказы не найдены
                </div>
            )}

            <div className="panel-card" style={{ marginTop: '2rem' }}>
                <h4>Статистика заказов</h4>
                <div className="stats-grid">
                    <div className="stat-card">
                        <span className="stat-number">{orders.length}</span>
                        <span className="stat-label">Всего заказов</span>
                    </div>
                    <div className="stat-card">
                        <span className="stat-number">
                            {orders.filter(o => o.status === 'completed').length}
                        </span>
                        <span className="stat-label">Выполнено</span>
                    </div>
                    <div className="stat-card">
                        <span className="stat-number">
                            {orders.filter(o => o.status === 'in_progress').length}
                        </span>
                        <span className="stat-label">В процессе</span>
                    </div>
                    <div className="stat-card">
                        <span className="stat-number">
                            {orders.filter(o => o.status === 'pending').length}
                        </span>
                        <span className="stat-label">Ожидает</span>
                    </div>
                </div>
            </div>

            {selectedOrder && (
                <OrderDetailsModal
                    order={selectedOrder}
                    onClose={() => setSelectedOrder(null)}
                />
            )}
        </div>
    );
};

export default OrderManagement;