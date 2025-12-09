import React, { useState, useEffect } from 'react';

const SubscriptionManagement = () => {
    const [subscriptions, setSubscriptions] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showForm, setShowForm] = useState(false);
    const [editingSubscription, setEditingSubscription] = useState(null);
    const [formData, setFormData] = useState({
        name: '',
        description: '',
        price: '',
        duration: '',
        ordersLimit: '',
        period: 'month',
        features: [{ name: '', included: true }],
        isActive: true
    });

    useEffect(() => {
        fetchSubscriptions();
    }, []);

    const fetchSubscriptions = async () => {
        try {
            const token = localStorage.getItem('token');
            const response = await fetch('http://localhost:5000/api/subscriptions', {
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            });

            if (response.ok) {
                const data = await response.json();
                setSubscriptions(data);
            }
        } catch (error) {
            console.error('Ошибка загрузки подписок:', error);
        } finally {
            setLoading(false);
        }
    };

    const formatPrice = (price) => {
        return `${price} BYN`;
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            const token = localStorage.getItem('token');
            const url = editingSubscription
                ? `http://localhost:5000/api/subscriptions/${editingSubscription._id}`
                : 'http://localhost:5000/api/subscriptions';

            const method = editingSubscription ? 'PUT' : 'POST';

            const response = await fetch(url, {
                method,
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(formData)
            });

            if (response.ok) {
                setShowForm(false);
                setEditingSubscription(null);
                setFormData({
                    name: '',
                    description: '',
                    price: '',
                    duration: '',
                    ordersLimit: '',
                    period: 'month',
                    features: [{ name: '', included: true }],
                    isActive: true
                });
                fetchSubscriptions();
                alert(editingSubscription ? 'Подписка обновлена!' : 'Подписка создана!');
            }
        } catch (error) {
            console.error('Ошибка сохранения подписки:', error);
            alert('Ошибка при сохранении подписки');
        }
    };

    const handleEdit = (subscription) => {
        setEditingSubscription(subscription);
        setFormData({
            name: subscription.name,
            description: subscription.description,
            price: subscription.price,
            duration: subscription.duration,
            ordersLimit: subscription.ordersLimit,
            period: subscription.period,
            features: subscription.features.length > 0 ? subscription.features : [{ name: '', included: true }],
            isActive: subscription.isActive
        });
        setShowForm(true);
    };

    const handleDelete = async (subscriptionId) => {
        if (window.confirm('Вы уверены, что хотите удалить эту подписку?')) {
            try {
                const token = localStorage.getItem('token');
                const response = await fetch(`http://localhost:5000/api/subscriptions/${subscriptionId}`, {
                    method: 'DELETE',
                    headers: {
                        'Authorization': `Bearer ${token}`
                    }
                });

                if (response.ok) {
                    fetchSubscriptions();
                    alert('Подписка удалена!');
                }
            } catch (error) {
                console.error('Ошибка удаления подписки:', error);
                alert('Ошибка при удалении подписки');
            }
        }
    };

    const addFeature = () => {
        setFormData({
            ...formData,
            features: [...formData.features, { name: '', included: true }]
        });
    };

    const removeFeature = (index) => {
        const newFeatures = formData.features.filter((_, i) => i !== index);
        setFormData({
            ...formData,
            features: newFeatures
        });
    };

    const updateFeature = (index, field, value) => {
        const newFeatures = formData.features.map((feature, i) =>
            i === index ? { ...feature, [field]: value } : feature
        );
        setFormData({
            ...formData,
            features: newFeatures
        });
    };

    const getSubscriptionDetails = (subscription) => {
        switch (subscription.name) {
            case 'Базовая':
                return '1 заказ в неделю';
            case 'Премиум':
                return '1 заказ в день';
            case 'Президентская':
                return 'Неограниченное количество заказов';
            default:
                return `${subscription.ordersLimit} заказов в ${subscription.period === 'day' ? 'день' :
                    subscription.period === 'week' ? 'неделю' :
                        subscription.period === 'month' ? 'месяц' : 'период'}`;
        }
    };

    if (loading) {
        return (
            <div className="subscription-management">
                <h3>Управление подписками</h3>
                <div style={{ textAlign: 'center', padding: '2rem' }}>
                    Загрузка подписок...
                </div>
            </div>
        );
    }

    return (
        <div className="subscription-management">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
                <h3>Управление подписками</h3>
                <button
                    className="btn btn-primary"
                    onClick={() => {
                        setEditingSubscription(null);
                        setFormData({
                            name: '',
                            description: '',
                            price: '',
                            duration: '',
                            ordersLimit: '',
                            period: 'month',
                            features: [{ name: '', included: true }],
                            isActive: true
                        });
                        setShowForm(true);
                    }}
                >
                    ➕ Добавить подписку
                </button>
            </div>

            {subscriptions.length === 0 ? (
                <div className="panel-card" style={{ textAlign: 'center', padding: '2rem' }}>
                    <p>Подписки не найдены</p>
                </div>
            ) : (
                <div className="table-container">
                    <table className="table">
                        <thead>
                            <tr>
                                <th>Название</th>
                                <th>Описание</th>
                                <th>Цена</th>
                                <th>Лимит заказов</th>
                                <th>Длительность</th>
                                <th>Статус</th>
                                <th>Действия</th>
                            </tr>
                        </thead>
                        <tbody>
                            {subscriptions.map(subscription => (
                                <tr key={subscription._id}>
                                    <td>
                                        <strong>{subscription.name}</strong>
                                    </td>
                                    <td>{subscription.description}</td>
                                    <td>
                                        <strong>{formatPrice(subscription.price)}</strong>
                                    </td>
                                    <td>{getSubscriptionDetails(subscription)}</td>
                                    <td>{subscription.duration} дней</td>
                                    <td>
                                        <span style={{
                                            padding: '0.25rem 0.5rem',
                                            borderRadius: '12px',
                                            fontSize: '0.8rem',
                                            background: subscription.isActive ? '#27ae60' : '#95a5a6',
                                            color: 'white'
                                        }}>
                                            {subscription.isActive ? 'Активна' : 'Неактивна'}
                                        </span>
                                    </td>
                                    <td>
                                        <div className="action-buttons">
                                            <button
                                                className="btn btn-outline-blue"
                                                onClick={() => handleEdit(subscription)}
                                            >
                                                ✏️ Редактировать
                                            </button>
                                            <button
                                                className="btn btn-danger"
                                                onClick={() => handleDelete(subscription._id)}
                                            >
                                                🗑️ Удалить
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}

            {/* Форма создания/редактирования подписки */}
            {showForm && (
                <div className="modal-overlay">
                    <div className="modal-content" style={{ maxWidth: '600px' }}>
                        <button
                            className="modal-close"
                            onClick={() => {
                                setShowForm(false);
                                setEditingSubscription(null);
                            }}
                        >
                            ✕
                        </button>
                        <h3>{editingSubscription ? 'Редактирование подписки' : 'Создание новой подписки'}</h3>

                        <form onSubmit={handleSubmit} className="auth-form">
                            <div className="form-row">
                                <div className="form-group">
                                    <label>Название:</label>
                                    <input
                                        type="text"
                                        value={formData.name}
                                        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                        placeholder="Базовая"
                                        required
                                    />
                                </div>
                                <div className="form-group">
                                    <label>Цена (BYN):</label>
                                    <input
                                        type="number"
                                        value={formData.price}
                                        onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                                        placeholder="5"
                                        min="0"
                                        step="0.01"
                                        required
                                    />
                                </div>
                            </div>

                            <div className="form-group">
                                <label>Описание:</label>
                                <textarea
                                    value={formData.description}
                                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                                    placeholder="Описание подписки..."
                                    rows="2"
                                    required
                                />
                            </div>

                            <div className="form-row">
                                <div className="form-group">
                                    <label>Длительность (дней):</label>
                                    <input
                                        type="number"
                                        value={formData.duration}
                                        onChange={(e) => setFormData({ ...formData, duration: e.target.value })}
                                        placeholder="30"
                                        min="1"
                                        required
                                    />
                                </div>
                                <div className="form-group">
                                    <label>Лимит заказов:</label>
                                    <input
                                        type="number"
                                        value={formData.ordersLimit}
                                        onChange={(e) => setFormData({ ...formData, ordersLimit: e.target.value })}
                                        placeholder="1"
                                        min="1"
                                        required
                                    />
                                </div>
                                <div className="form-group">
                                    <label>Период:</label>
                                    <select
                                        value={formData.period}
                                        onChange={(e) => setFormData({ ...formData, period: e.target.value })}
                                    >
                                        <option value="day">День</option>
                                        <option value="week">Неделя</option>
                                        <option value="month">Месяц</option>
                                    </select>
                                </div>
                            </div>

                            <div className="form-group">
                                <label>Функции:</label>
                                {formData.features.map((feature, index) => (
                                    <div key={index} className="form-row" style={{ alignItems: 'center', marginBottom: '0.5rem' }}>
                                        <div className="form-group" style={{ flex: 1 }}>
                                            <input
                                                type="text"
                                                value={feature.name}
                                                onChange={(e) => updateFeature(index, 'name', e.target.value)}
                                                placeholder="Название функции"
                                            />
                                        </div>
                                        <div className="form-group">
                                            <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                                <input
                                                    type="checkbox"
                                                    checked={feature.included}
                                                    onChange={(e) => updateFeature(index, 'included', e.target.checked)}
                                                />
                                                Включено
                                            </label>
                                        </div>
                                        {formData.features.length > 1 && (
                                            <button
                                                type="button"
                                                className="btn btn-danger"
                                                onClick={() => removeFeature(index)}
                                                style={{ padding: '0.5rem' }}
                                            >
                                                ❌
                                            </button>
                                        )}
                                    </div>
                                ))}
                                <button
                                    type="button"
                                    className="btn btn-outline-blue"
                                    onClick={addFeature}
                                    style={{ marginTop: '0.5rem' }}
                                >
                                    ➕ Добавить функцию
                                </button>
                            </div>

                            <div className="form-group">
                                <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                    <input
                                        type="checkbox"
                                        checked={formData.isActive}
                                        onChange={(e) => setFormData({ ...formData, isActive: e.target.checked })}
                                    />
                                    Активная подписка
                                </label>
                            </div>

                            <div className="action-buttons">
                                <button type="submit" className="btn btn-primary">
                                    {editingSubscription ? '💾 Сохранить изменения' : '➕ Создать подписку'}
                                </button>
                                <button
                                    type="button"
                                    className="btn btn-outline-blue"
                                    onClick={() => {
                                        setShowForm(false);
                                        setEditingSubscription(null);
                                    }}
                                >
                                    ❌ Отмена
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default SubscriptionManagement;