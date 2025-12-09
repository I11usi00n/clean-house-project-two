import React, { useState, useEffect, useCallback } from 'react';
import CourierProfile from './CourierProfile';

const CourierPanel = ({ user }) => {
    const [activeTab, setActiveTab] = useState('orders');
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);

    const fetchOrders = useCallback(async () => {
        try {
            const token = localStorage.getItem('token');
            const response = await fetch('http://localhost:5000/api/orders/available', {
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
    }, []);

    useEffect(() => {
        fetchOrders();
        const interval = setInterval(fetchOrders, 30000);
        return () => clearInterval(interval);
    }, [fetchOrders]);

    const assignToOrder = async (orderId) => {
        try {
            const token = localStorage.getItem('token');
            const response = await fetch(`http://localhost:5000/api/orders/${orderId}/assign`, {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            });

            if (response.ok) {
                fetchOrders();
            }
        } catch (error) {
            console.error('Ошибка назначения заказа:', error);
        }
    };

    const startOrder = async (orderId) => {
        try {
            const token = localStorage.getItem('token');
            const response = await fetch(`http://localhost:5000/api/orders/${orderId}/start`, {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            });

            if (response.ok) {
                fetchOrders();
            }
        } catch (error) {
            console.error('Ошибка начала заказа:', error);
        }
    };

    const completeOrder = async (orderId) => {
        try {
            const token = localStorage.getItem('token');
            const response = await fetch(`http://localhost:5000/api/orders/${orderId}/complete`, {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            });

            if (response.ok) {
                fetchOrders();
            }
        } catch (error) {
            console.error('Ошибка завершения заказа:', error);
        }
    };

    const getStatusColor = (status) => {
        switch (status) {
            case 'completed': return '#27ae60';
            case 'waiting_confirmation': return '#f39c12';
            case 'in_progress': return '#3498db';
            case 'assigned': return '#f39c12';
            case 'pending': return '#95a5a6';
            case 'cancelled': return '#e74c3c';
            default: return '#95a5a6';
        }
    };

    const getStatusText = (status) => {
        switch (status) {
            case 'completed': return 'Выполнен';
            case 'waiting_confirmation': return 'Ожидает подтверждения';
            case 'in_progress': return 'В процессе';
            case 'assigned': return 'Назначен вам';
            case 'pending': return 'Ожидает курьера';
            case 'cancelled': return 'Отменен';
            default: return status;
        }
    };

    const calculateDuration = (startTime, endTime) => {
        if (!startTime || !endTime) return null;
        const start = new Date(startTime);
        const end = new Date(endTime);
        const diffMs = end - start;
        const minutes = Math.floor(diffMs / 60000);
        return `${minutes} мин`;
    };

    const getActionButton = (order) => {
        if (order.courier && order.courier._id === user._id) {
            if (order.status === 'assigned') {
                return (
                    <div className="action-buttons">
                        <button
                            className="btn btn-primary"
                            onClick={() => startOrder(order._id)}
                        >
                            🚀 Начать выполнение
                        </button>
                    </div>
                );
            } else if (order.status === 'in_progress') {
                return (
                    <div className="action-buttons">
                        <button
                            className="btn btn-success"
                            onClick={() => completeOrder(order._id)}
                        >
                            ✅ Завершить заказ
                        </button>
                    </div>
                );
            }
        } else if (!order.courier && order.status === 'pending') {
            return (
                <button
                    className="btn btn-primary"
                    onClick={() => assignToOrder(order._id)}
                >
                    ✅ Взять заказ
                </button>
            );
        }
        return null;
    };

    const handleProfileUpdate = () => {
        window.location.reload();
    };

    if (loading) {
        return (
            <div className="courier-panel">
                <h3>🚚 Панель курьера</h3>
                <div style={{ textAlign: 'center', padding: '2rem' }}>
                    Загрузка заказов...
                </div>
            </div>
        );
    }

    return (
        <div className="courier-panel">
            <div className="panel-header">
                <h2>🚚 Панель курьера</h2>
                <nav className="admin-nav">
                    <button
                        className={`nav-btn ${activeTab === 'orders' ? 'active' : ''}`}
                        onClick={() => setActiveTab('orders')}
                    >
                        📦 Активные заказы
                    </button>
                    <button
                        className={`nav-btn ${activeTab === 'profile' ? 'active' : ''}`}
                        onClick={() => setActiveTab('profile')}
                    >
                        👤 Профиль
                    </button>
                </nav>
            </div>

            <div className="panel-content">
                {activeTab === 'orders' && (
                    <>
                        <h3>Активные заявки</h3>

                        {orders.length === 0 ? (
                            <div style={{ textAlign: 'center', padding: '2rem', color: '#7f8c8d' }}>
                                <p>На данный момент нет доступных заказов</p>
                                <p>Заказы появятся здесь, когда клиенты создадут новые заявки</p>
                            </div>
                        ) : (
                            <div className="panel-grid">
                                {orders.map(order => (
                                    <div key={order._id} className="panel-card">
                                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', marginBottom: '1rem' }}>
                                            <div>
                                                <h4>Заказ #{order._id.slice(-6)}</h4>
                                                <p style={{ color: '#7f8c8d', margin: 0 }}>
                                                    {order.client.profile.firstName} {order.client.profile.lastName}
                                                </p>
                                            </div>
                                            <span style={{
                                                padding: '0.25rem 0.5rem',
                                                borderRadius: '12px',
                                                fontSize: '0.8rem',
                                                fontWeight: 'bold',
                                                background: getStatusColor(order.status),
                                                color: 'white'
                                            }}>
                                                {getStatusText(order.status)}
                                            </span>
                                        </div>

                                        <div style={{ marginBottom: '1rem' }}>
                                            <p><strong>📞 Телефон:</strong> {order.phone}</p>
                                            <p><strong>📍 Адрес:</strong> {order.address.street}, {order.address.city}</p>
                                            <p><strong>⏰ Время:</strong> {order.preferredTime}</p>
                                            {order.notes && (
                                                <p><strong>📝 Примечание клиента:</strong> {order.notes}</p>
                                            )}
                                            {order.subscription && (
                                                <p><strong>💳 Тип:</strong> {order.type === 'one_time' ? 'Разовый заказ' : order.subscription.name}</p>
                                            )}
                                        </div>

                                        <div style={{ marginBottom: '1rem' }}>
                                            <p><strong>Дата создания:</strong> {new Date(order.createdAt).toLocaleString()}</p>
                                            {order.assignedAt && order.courier && (
                                                <p><strong>Взял в работу:</strong> {new Date(order.assignedAt).toLocaleTimeString()}</p>
                                            )}
                                            {order.startedAt && (
                                                <p><strong>Начал выполнение:</strong> {new Date(order.startedAt).toLocaleTimeString()}</p>
                                            )}
                                            {order.completedAt && (
                                                <p><strong>Завершил:</strong> {new Date(order.completedAt).toLocaleTimeString()}</p>
                                            )}
                                            {order.startedAt && order.completedAt && (
                                                <p><strong>⏱️ Время выполнения:</strong> {calculateDuration(order.startedAt, order.completedAt)}</p>
                                            )}
                                        </div>

                                        <div className="action-buttons">
                                            {getActionButton(order)}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}

                        <div className="panel-card" style={{ marginTop: '2rem' }}>
                            <h4>Статусы заказов</h4>
                            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem' }}>
                                <div style={{ textAlign: 'center' }}>
                                    <div style={{
                                        width: '20px',
                                        height: '20px',
                                        background: '#95a5a6',
                                        borderRadius: '50%',
                                        margin: '0 auto 0.5rem auto'
                                    }}></div>
                                    <div style={{ fontSize: '0.9rem' }}>Ожидает</div>
                                </div>
                                <div style={{ textAlign: 'center' }}>
                                    <div style={{
                                        width: '20px',
                                        height: '20px',
                                        background: '#f39c12',
                                        borderRadius: '50%',
                                        margin: '0 auto 0.5rem auto'
                                    }}></div>
                                    <div style={{ fontSize: '0.9rem' }}>Назначен</div>
                                </div>
                                <div style={{ textAlign: 'center' }}>
                                    <div style={{
                                        width: '20px',
                                        height: '20px',
                                        background: '#3498db',
                                        borderRadius: '50%',
                                        margin: '0 auto 0.5rem auto'
                                    }}></div>
                                    <div style={{ fontSize: '0.9rem' }}>В процессе</div>
                                </div>
                                <div style={{ textAlign: 'center' }}>
                                    <div style={{
                                        width: '20px',
                                        height: '20px',
                                        background: '#f39c12',
                                        borderRadius: '50%',
                                        margin: '0 auto 0.5rem auto'
                                    }}></div>
                                    <div style={{ fontSize: '0.9rem' }}>Ожидает подтверждения</div>
                                </div>
                                <div style={{ textAlign: 'center' }}>
                                    <div style={{
                                        width: '20px',
                                        height: '20px',
                                        background: '#27ae60',
                                        borderRadius: '50%',
                                        margin: '0 auto 0.5rem auto'
                                    }}></div>
                                    <div style={{ fontSize: '0.9rem' }}>Выполнен</div>
                                </div>
                            </div>
                        </div>
                    </>
                )}

                {activeTab === 'profile' && (
                    <CourierProfile user={user} onUpdate={handleProfileUpdate} />
                )}
            </div>
        </div>
    );
};

export default CourierPanel;