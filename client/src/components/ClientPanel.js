import React, { useState, useEffect } from 'react';
import RatingModal from './RatingModal';
import OneTimeOrder from './OneTimeOrder';
import Onboarding from './Onboarding';
import SubscriptionOrderModal from './SubscriptionOrderModal';

const ClientPanel = ({ user }) => {
    const [activeTab, setActiveTab] = useState('subscriptions');
    const [subscriptions, setSubscriptions] = useState([]);
    const [orders, setOrders] = useState([]);
    const [showOrderForm, setShowOrderForm] = useState(false);
    const [showPaymentForm, setShowPaymentForm] = useState(false);
    const [selectedSubscription, setSelectedSubscription] = useState(null);
    const [ratingModal, setRatingModal] = useState(null);
    const [userWithSubscription, setUserWithSubscription] = useState(user);
    const [showOnboarding, setShowOnboarding] = useState(false);
    const [showSubscriptionOrderModal, setShowSubscriptionOrderModal] = useState(false);
    const [orderForm, setOrderForm] = useState({
        address: user.address || { street: '', city: '', zipCode: '' },
        phone: user.profile.phone || '',
        preferredTime: '',
        notes: ''
    });
    const [paymentForm, setPaymentForm] = useState({
        cardNumber: '',
        expiryDate: '',
        cvv: '',
        cardholder: ''
    });
    const [canCreateOrder, setCanCreateOrder] = useState(true);
    const [orderLimitReason, setOrderLimitReason] = useState('');

    useEffect(() => {
        fetchSubscriptions();
        fetchOrders();
        checkOrderCreation();
        fetchUserWithSubscription();

        const onboardingShown = localStorage.getItem('onboarding_shown');
        if (!onboardingShown) {
            setShowOnboarding(true);
        }
    }, []);

    const fetchUserWithSubscription = async () => {
        try {
            const token = localStorage.getItem('token');
            const response = await fetch('http://localhost:5000/api/users/me-with-subscription', {
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            });
            if (response.ok) {
                const userData = await response.json();
                setUserWithSubscription(userData);
            } else {
                const fallbackResponse = await fetch('http://localhost:5000/api/users/me', {
                    headers: {
                        'Authorization': `Bearer ${token}`
                    }
                });
                if (fallbackResponse.ok) {
                    const fallbackData = await fallbackResponse.json();
                    setUserWithSubscription(fallbackData);
                }
            }
        } catch (error) {
            console.error('Ошибка загрузки данных пользователя:', error);
        }
    };

    const fetchSubscriptions = async () => {
        try {
            const response = await fetch('http://localhost:5000/api/subscriptions');
            if (response.ok) {
                const data = await response.json();
                setSubscriptions(data.filter(sub => sub.isActive));
            }
        } catch (error) {
            console.error('Ошибка загрузки подписок:', error);
        }
    };

    const fetchOrders = async () => {
        try {
            const token = localStorage.getItem('token');
            const response = await fetch('http://localhost:5000/api/orders/my-orders', {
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
        }
    };

    const checkOrderCreation = async () => {
        try {
            const token = localStorage.getItem('token');
            const response = await fetch('http://localhost:5000/api/subscriptions/can-create-order', {
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            });
            if (response.ok) {
                const data = await response.json();
                setCanCreateOrder(data.canCreate);
                setOrderLimitReason(data.reason || '');
            }
        } catch (error) {
            console.error('Ошибка проверки подписки:', error);
        }
    };

    const handlePurchaseSubscription = async (e) => {
        e.preventDefault();
        try {
            const token = localStorage.getItem('token');
            const response = await fetch('http://localhost:5000/api/subscriptions/purchase', {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    subscriptionId: selectedSubscription._id,
                    cardDetails: paymentForm
                })
            });

            if (response.ok) {
                setShowPaymentForm(false);
                setSelectedSubscription(null);
                setPaymentForm({
                    cardNumber: '',
                    expiryDate: '',
                    cvv: '',
                    cardholder: ''
                });
                checkOrderCreation();
                fetchUserWithSubscription();
                alert('Подписка успешно приобретена! Теперь вы можете создавать заказы.');
            } else {
                const errorData = await response.json();
                alert(errorData.message || 'Ошибка при покупке подписки');
            }
        } catch (error) {
            console.error('Ошибка покупки подписки:', error);
            alert('Ошибка при покупке подписки');
        }
    };

    const handleOrderSubmit = async (e) => {
        e.preventDefault();
        try {
            const token = localStorage.getItem('token');
            const response = await fetch('http://localhost:5000/api/orders', {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(orderForm)
            });

            if (response.ok) {
                const data = await response.json();
                setShowOrderForm(false);
                setOrderForm({
                    address: user.address || { street: '', city: '', zipCode: '' },
                    phone: user.profile.phone || '',
                    preferredTime: '',
                    notes: ''
                });
                fetchOrders();
                checkOrderCreation();
                fetchUserWithSubscription();
                alert('Заказ успешно создан!');
            } else {
                const errorData = await response.json();
                console.error('Ошибка создания заказа:', errorData);
                alert(errorData.message || 'Ошибка при создании заказа');
            }
        } catch (error) {
            console.error('Ошибка создания заказа:', error);
            alert('Ошибка соединения с сервером');
        }
    };

    const confirmOrder = async (orderId) => {
        try {
            const token = localStorage.getItem('token');
            const response = await fetch(`http://localhost:5000/api/orders/${orderId}/confirm`, {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            });

            if (response.ok) {
                fetchOrders();
                alert('Заказ подтвержден! Теперь вы можете оценить работу курьера.');
            }
        } catch (error) {
            console.error('Ошибка подтверждения заказа:', error);
        }
    };

    const handleRateOrder = async (orderId, rating, comment) => {
        try {
            const token = localStorage.getItem('token');
            const response = await fetch(`http://localhost:5000/api/orders/${orderId}/rate`, {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ rating, comment })
            });

            if (response.ok) {
                fetchOrders();
                setRatingModal(null);
                alert('Спасибо за вашу оценку!');
            }
        } catch (error) {
            console.error('Ошибка оценки заказа:', error);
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
            case 'assigned': return 'Назначен курьеру';
            case 'pending': return 'Ожидает';
            case 'cancelled': return 'Отменен';
            default: return status;
        }
    };

    const cancelOrderByClient = async (orderId) => {
        try {
            const token = localStorage.getItem('token');
            const response = await fetch(`http://localhost:5000/api/orders/${orderId}/cancel-by-client`, {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            });

            if (response.ok) {
                fetchOrders();
                checkOrderCreation();
                fetchUserWithSubscription();
                alert('Заказ успешно отменен!');
            } else {
                const errorData = await response.json();
                alert(errorData.message || 'Ошибка при отмене заказа');
            }
        } catch (error) {
            console.error('Ошибка отмены заказа:', error);
            alert('Ошибка соединения с сервером');
        }
    };

    const getHardcodedSubscriptionInfo = (subscriptionId) => {
        const subscriptions = {
            '691ca8eb52a16d1432e50edb': { name: 'Базовая', limit: '1 заказ в неделю' },
            '691ca92252a16d1432e50ee1': { name: 'Люкс', limit: '1 заказ в день' },
            '691ca96152a16d1432e50eea': { name: 'Премиум', limit: '100 заказов в день' }
        };

        return subscriptions[subscriptionId] || { name: 'Неизвестно', limit: '0 заказов' };
    };

    const formatPrice = (price) => {
        return `${price} BYN`;
    };

    const handleOnboardingComplete = () => {
        setShowOnboarding(false);
    };

    return (
        <div className="client-panel">
            {showOnboarding && (
                <Onboarding onComplete={handleOnboardingComplete} />
            )}

            <div className="panel-header">
                <h2>👤 Панель клиента</h2>
                <nav className="admin-nav">
                    <button
                        className={`nav-btn ${activeTab === 'profile' ? 'active' : ''}`}
                        onClick={() => setActiveTab('profile')}
                    >
                        👤 Профиль
                    </button>
                    <button
                        className={`nav-btn ${activeTab === 'subscriptions' ? 'active' : ''}`}
                        onClick={() => setActiveTab('subscriptions')}
                    >
                        💳 Подписки
                    </button>
                    <button
                        className={`nav-btn ${activeTab === 'orders' ? 'active' : ''}`}
                        onClick={() => setActiveTab('orders')}
                    >
                        📦 Мои заказы
                    </button>
                </nav>
            </div>

            <div className="panel-content">
                {activeTab === 'profile' && (
                    <div>
                        <h3>Информация профиля</h3>
                        <div className="panel-grid">
                            <div className="panel-card">
                                <h4>Основная информация</h4>
                                <p><strong>Имя:</strong> {userWithSubscription.profile.firstName} {userWithSubscription.profile.lastName}</p>
                                <p><strong>Email:</strong> {userWithSubscription.email}</p>
                                <p><strong>Телефон:</strong> {userWithSubscription.profile.phone}</p>
                            </div>

                            <div className="panel-card">
                                <h4>Адрес</h4>
                                {userWithSubscription.address ? (
                                    <>
                                        <p><strong>Улица:</strong> {userWithSubscription.address.street}</p>
                                        <p><strong>Город:</strong> {userWithSubscription.address.city}</p>
                                        {userWithSubscription.address.zipCode && <p><strong>Индекс:</strong> {userWithSubscription.address.zipCode}</p>}
                                    </>
                                ) : (
                                    <p>Адрес не указан</p>
                                )}
                            </div>

                            {userWithSubscription.activeSubscription ? (
                                <div className="panel-card" style={{ border: '2px solid #27ae60', background: '#f8fff9' }}>
                                    <h4 style={{ color: '#27ae60' }}>✅ Активная подписка</h4>

                                    {(() => {
                                        const subInfo = getHardcodedSubscriptionInfo(userWithSubscription.activeSubscription.subscription);
                                        return (
                                            <>
                                                <p><strong>Тип:</strong> {subInfo.name}</p>
                                                <p><strong>Лимит:</strong> {subInfo.limit}</p>
                                            </>
                                        );
                                    })()}

                                    <p><strong>Использовано заказов:</strong> {userWithSubscription.activeSubscription.ordersUsed}</p>
                                    <p><strong>Активирована:</strong> {userWithSubscription.activeSubscription.purchasedAt ?
                                        new Date(userWithSubscription.activeSubscription.purchasedAt).toLocaleDateString() : 'Не указана'}</p>
                                    <p><strong>Действует до:</strong> {userWithSubscription.activeSubscription.expiresAt ?
                                        new Date(userWithSubscription.activeSubscription.expiresAt).toLocaleDateString() : 'Не указана'}</p>
                                </div>
                            ) : (
                                <div className="panel-card" style={{ border: '2px solid #f39c12', background: '#fff3cd' }}>
                                    <h4 style={{ color: '#856404' }}>⚠️ Нет активной подписки</h4>
                                    <p>Для создания заказов необходимо приобрести подписку</p>
                                </div>
                            )}
                        </div>
                    </div>
                )}

                {activeTab === 'subscriptions' && (
                    <div>
                        <h3>Доступные подписки</h3>

                        {subscriptions.length === 0 ? (
                            <div className="panel-card" style={{ textAlign: 'center', padding: '2rem' }}>
                                <p>На данный момент нет доступных подписок</p>
                            </div>
                        ) : (
                            <div className="panel-grid">
                                {subscriptions.map(subscription => {
                                    const isActive = userWithSubscription.activeSubscription?.subscription?._id === subscription._id;
                                    return (
                                        <div
                                            key={subscription._id}
                                            className="panel-card"
                                            style={{
                                                border: isActive ? '2px solid #27ae60' : '1px solid #ddd',
                                                background: isActive ? '#f8fff9' : 'white',
                                                position: 'relative'
                                            }}
                                        >
                                            {isActive && (
                                                <div style={{
                                                    position: 'absolute',
                                                    top: '10px',
                                                    right: '10px',
                                                    padding: '0.25rem 0.5rem',
                                                    borderRadius: '12px',
                                                    fontSize: '0.8rem',
                                                    background: '#27ae60',
                                                    color: 'white',
                                                    fontWeight: 'bold'
                                                }}>
                                                    Активна
                                                </div>
                                            )}

                                            <h4>{subscription.name}</h4>

                                            <p style={{ color: '#7f8c8d' }}>{subscription.description}</p>

                                            <div style={{ margin: '1rem 0' }}>
                                                <strong style={{ fontSize: '1.5rem', color: '#3498db' }}>
                                                    {formatPrice(subscription.price)}
                                                </strong>
                                                <span style={{ color: '#7f8c8d' }}> / {subscription.duration} дней</span>
                                            </div>

                                            <div style={{ marginBottom: '1rem' }}>
                                                <p><strong>Лимит заказов:</strong> {subscription.ordersLimit} заказ{subscription.ordersLimit !== 1 ? 'а' : ''} в {subscription.period === 'day' ? 'день' : subscription.period === 'week' ? 'неделю' : 'месяц'}</p>
                                            </div>

                                            <div style={{ marginBottom: '1rem' }}>
                                                <h5>Включено:</h5>
                                                <ul>
                                                    {subscription.features
                                                        .filter(f => f.included)
                                                        .map((feature, index) => (
                                                            <li key={index}>✓ {feature.name}</li>
                                                        ))}
                                                </ul>
                                            </div>

                                            {!isActive && (
                                                <button
                                                    className="btn btn-primary"
                                                    onClick={() => {
                                                        setSelectedSubscription(subscription);
                                                        setShowPaymentForm(true);
                                                    }}
                                                    style={{ width: '100%' }}
                                                >
                                                    💳 Купить за {formatPrice(subscription.price)}
                                                </button>
                                            )}
                                        </div>
                                    );
                                })}
                            </div>
                        )}
                    </div>
                )}

                {activeTab === 'orders' && (
                    <div>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                            <h3>Мои заказы</h3>
                            <div style={{ display: 'flex', gap: '1rem' }}>
                                <OneTimeOrder
                                    user={user}
                                    onOrderCreated={() => {
                                        fetchOrders();
                                        checkOrderCreation();
                                    }}
                                />
                                <button
                                    className="btn btn-primary"
                                    onClick={() => {
                                        if (!canCreateOrder) {
                                            alert(orderLimitReason);
                                            return;
                                        }
                                        setShowSubscriptionOrderModal(true);
                                    }}
                                    disabled={!canCreateOrder}
                                >
                                    📦 Создать заказ по подписке
                                </button>
                            </div>
                        </div>

                        {!canCreateOrder && (
                            <div className="panel-card" style={{ background: '#f8d7da', borderColor: '#f5c6cb', marginBottom: '2rem' }}>
                                <h4 style={{ color: '#721c24' }}>⚠️ Невозможно создать заказ</h4>
                                <p style={{ color: '#721c24', margin: 0 }}>{orderLimitReason}</p>
                            </div>
                        )}

                        {orders.length === 0 ? (
                            <div style={{ textAlign: 'center', padding: '2rem', color: '#7f8c8d' }}>
                                <p>У вас пока нет заказов</p>
                                {!user.activeSubscription && (
                                    <p>Для создания заказа необходимо приобрести подписку</p>
                                )}
                            </div>
                        ) : (
                            <div className="table-container">
                                <table className="table">
                                    <thead>
                                        <tr>
                                            <th>Адрес</th>
                                            <th>Время</th>
                                            <th>Статус</th>
                                            <th>Курьер</th>
                                            <th>Дата создания</th>
                                            <th>Действия</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {orders.map(order => (
                                            <tr key={order._id}>
                                                <td>{order.address.street}, {order.address.city}</td>
                                                <td>{order.preferredTime}</td>
                                                <td>
                                                    <span style={{
                                                        color: getStatusColor(order.status),
                                                        fontWeight: 'bold'
                                                    }}>
                                                        {getStatusText(order.status)}
                                                    </span>
                                                </td>
                                                <td>
                                                    {order.courier
                                                        ? `${order.courier.profile.firstName} ${order.courier.profile.lastName}`
                                                        : 'Не назначен'
                                                    }
                                                </td>
                                                <td>{new Date(order.createdAt).toLocaleDateString()}</td>
                                                <td>
                                                    {order.status === 'pending' && (
                                                        <button
                                                            className="btn btn-danger"
                                                            onClick={() => {
                                                                if (window.confirm('Вы уверены, что хотите отменить этот заказ?')) {
                                                                    cancelOrderByClient(order._id);
                                                                }
                                                            }}
                                                            style={{ marginBottom: '0.5rem' }}
                                                        >
                                                            ❌ Отменить заказ
                                                        </button>
                                                    )}
                                                    {order.status === 'waiting_confirmation' && (
                                                        <button
                                                            className="btn btn-success"
                                                            onClick={() => confirmOrder(order._id)}
                                                        >
                                                            ✅ Подтвердить выполнение
                                                        </button>
                                                    )}
                                                    {order.status === 'completed' && !order.clientRating && (
                                                        <button
                                                            className="btn btn-outline-blue"
                                                            onClick={() => setRatingModal(order)}
                                                        >
                                                            ⭐ Оценить
                                                        </button>
                                                    )}
                                                    {order.status === 'completed' && order.clientRating && (
                                                        <div>
                                                            <span>Оценка: {order.clientRating} ⭐</span>
                                                            {order.clientComment && (
                                                                <p style={{ margin: '0.5rem 0 0 0', fontSize: '0.9rem' }}>
                                                                    Комментарий: {order.clientComment}
                                                                </p>
                                                            )}
                                                        </div>
                                                    )}
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        )}
                    </div>
                )}

                {showOrderForm && (
                    <div className="modal-overlay">
                        <div className="modal-content">
                            <button className="modal-close" onClick={() => setShowOrderForm(false)}>✕</button>
                            <h3>Создание нового заказа</h3>

                            <form onSubmit={handleOrderSubmit} className="auth-form">
                                <div className="form-group">
                                    <label>Улица и дом:</label>
                                    <input
                                        type="text"
                                        value={orderForm.address.street}
                                        onChange={(e) => setOrderForm({
                                            ...orderForm,
                                            address: { ...orderForm.address, street: e.target.value }
                                        })}
                                        placeholder="ул. Примерная, д. 123"
                                        required
                                    />
                                </div>

                                <div className="form-row">
                                    <div className="form-group">
                                        <label>Город:</label>
                                        <input
                                            type="text"
                                            value={orderForm.address.city}
                                            onChange={(e) => setOrderForm({
                                                ...orderForm,
                                                address: { ...orderForm.address, city: e.target.value }
                                            })}
                                            placeholder="Минск"
                                            required
                                        />
                                    </div>
                                    <div className="form-group">
                                        <label>Индекс:</label>
                                        <input
                                            type="text"
                                            value={orderForm.address.zipCode}
                                            onChange={(e) => setOrderForm({
                                                ...orderForm,
                                                address: { ...orderForm.address, zipCode: e.target.value }
                                            })}
                                            placeholder="220000"
                                        />
                                    </div>
                                </div>

                                <div className="form-group">
                                    <label>Телефон:</label>
                                    <input
                                        type="tel"
                                        value={orderForm.phone}
                                        onChange={(e) => setOrderForm({ ...orderForm, phone: e.target.value })}
                                        placeholder="+375 (29) 123-45-67"
                                        required
                                    />
                                </div>

                                <div className="form-group">
                                    <label>Предпочтительное время:</label>
                                    <input
                                        type="text"
                                        value={orderForm.preferredTime}
                                        onChange={(e) => setOrderForm({ ...orderForm, preferredTime: e.target.value })}
                                        placeholder="14:00-16:00"
                                        required
                                    />
                                </div>

                                <div className="form-group">
                                    <label>Примечания:</label>
                                    <textarea
                                        value={orderForm.notes}
                                        onChange={(e) => setOrderForm({ ...orderForm, notes: e.target.value })}
                                        placeholder="Дополнительные пожелания..."
                                        rows="3"
                                    />
                                </div>

                                <div className="action-buttons">
                                    <button type="submit" className="btn btn-primary">
                                        📦 Создать заказ
                                    </button>
                                    <button
                                        type="button"
                                        className="btn btn-outline-blue"
                                        onClick={() => setShowOrderForm(false)}
                                    >
                                        ❌ Отмена
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>
                )}

                {showPaymentForm && selectedSubscription && (
                    <div className="modal-overlay">
                        <div className="modal-content">
                            <button className="modal-close" onClick={() => {
                                setShowPaymentForm(false);
                                setSelectedSubscription(null);
                            }}>✕</button>
                            <h3>Оплата подписки: {selectedSubscription.name}</h3>
                            <p style={{ textAlign: 'center', fontSize: '1.2rem', marginBottom: '2rem' }}>
                                Сумма к оплате: <strong>{formatPrice(selectedSubscription.price)}</strong>
                            </p>

                            <form onSubmit={handlePurchaseSubscription} className="auth-form">
                                <div className="form-group">
                                    <label>Номер карты:</label>
                                    <input
                                        type="text"
                                        value={paymentForm.cardNumber.replace(/\d{4}(?=.)/g, '$& ')}
                                        onChange={(e) => setPaymentForm({
                                            ...paymentForm,
                                            cardNumber: e.target.value.replace(/\s/g, '').slice(0, 16)
                                        })}
                                        placeholder="1234 5678 9012 3456"
                                        maxLength="19"
                                        required
                                    />
                                </div>

                                <div className="form-row">
                                    <div className="form-group">
                                        <label>Срок действия:</label>
                                        <input
                                            type="text"
                                            value={paymentForm.expiryDate}
                                            onChange={(e) => setPaymentForm({
                                                ...paymentForm,
                                                expiryDate: e.target.value.replace(/\D/g, '').replace(/(\d{2})(\d)/, '$1/$2').slice(0, 5)
                                            })}
                                            placeholder="MM/YY"
                                            maxLength="5"
                                            required
                                        />
                                    </div>
                                    <div className="form-group">
                                        <label>CVV:</label>
                                        <input
                                            type="text"
                                            value={paymentForm.cvv}
                                            onChange={(e) => setPaymentForm({
                                                ...paymentForm,
                                                cvv: e.target.value.replace(/\D/g, '').slice(0, 3)
                                            })}
                                            placeholder="123"
                                            maxLength="3"
                                            required
                                        />
                                    </div>
                                </div>

                                <div className="form-group">
                                    <label>Имя владельца:</label>
                                    <input
                                        type="text"
                                        value={paymentForm.cardholder}
                                        onChange={(e) => setPaymentForm({ ...paymentForm, cardholder: e.target.value })}
                                        placeholder="IVAN IVANOV"
                                        required
                                    />
                                </div>

                                <div className="action-buttons">
                                    <button type="submit" className="btn btn-primary">
                                        💳 Оплатить {formatPrice(selectedSubscription.price)}
                                    </button>
                                    <button
                                        type="button"
                                        className="btn btn-outline-blue"
                                        onClick={() => {
                                            setShowPaymentForm(false);
                                            setSelectedSubscription(null);
                                        }}
                                    >
                                        ❌ Отмена
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>
                )}

                {ratingModal && (
                    <RatingModal
                        order={ratingModal}
                        onRate={handleRateOrder}
                        onClose={() => setRatingModal(null)}
                    />
                )}

                {showSubscriptionOrderModal && (
                    <SubscriptionOrderModal
                        user={user}
                        onOrderCreated={() => {
                            fetchOrders();
                            checkOrderCreation();
                            setShowSubscriptionOrderModal(false);
                        }}
                        onClose={() => setShowSubscriptionOrderModal(false)}
                    />
                )}
            </div>
        </div>
    );
};

export default ClientPanel;