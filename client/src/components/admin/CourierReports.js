import React, { useState, useEffect } from 'react';

const CourierReports = () => {
    const [couriers, setCouriers] = useState([]);
    const [selectedCourier, setSelectedCourier] = useState('all');
    const [timeRange, setTimeRange] = useState('week');
    const [detailedView, setDetailedView] = useState(null);
    const [comments, setComments] = useState({});
    const [newComment, setNewComment] = useState('');

    useEffect(() => {
        fetchCourierReports();
    }, [selectedCourier, timeRange]);

    const fetchCourierReports = () => {
        // Временные данные для демонстрации
        const mockCouriers = [
            {
                id: 1,
                name: 'Иван Петров',
                email: 'ivan@cleanhouse.by',
                phone: '+375291234567',
                stats: {
                    totalOrders: 156,
                    completedOrders: 148,
                    rating: 4.8,
                    efficiency: '94%',
                    totalDistance: '256 км',
                    avgDeliveryTime: '25 мин',
                    thisWeek: {
                        orders: 25,
                        completed: 24,
                        issues: 1
                    }
                },
                recentActivity: [
                    { orderId: 'ORD-001', status: 'completed', time: '2 часа назад' },
                    { orderId: 'ORD-002', status: 'in_progress', time: '30 минут назад' },
                    { orderId: 'ORD-003', status: 'completed', time: '1 день назад' }
                ],
                comments: [
                    { id: 1, author: 'Администратор', text: 'Отличная работа на прошлой неделе!', date: '2024-01-15' },
                    { id: 2, author: 'Администратор', text: 'Быстрая доставка в сложных условиях', date: '2024-01-10' }
                ]
            },
            {
                id: 2,
                name: 'Мария Сидорова',
                email: 'maria@cleanhouse.by',
                phone: '+375292345678',
                stats: {
                    totalOrders: 134,
                    completedOrders: 128,
                    rating: 4.6,
                    efficiency: '92%',
                    totalDistance: '198 км',
                    avgDeliveryTime: '28 мин',
                    thisWeek: {
                        orders: 22,
                        completed: 20,
                        issues: 2
                    }
                },
                recentActivity: [
                    { orderId: 'ORD-004', status: 'completed', time: '3 часа назад' },
                    { orderId: 'ORD-005', status: 'completed', time: '5 часов назад' }
                ],
                comments: [
                    { id: 1, author: 'Администратор', text: 'Хорошие показатели эффективности', date: '2024-01-14' }
                ]
            }
        ];

        if (selectedCourier === 'all') {
            setCouriers(mockCouriers);
        } else {
            setCouriers(mockCouriers.filter(c => c.id === parseInt(selectedCourier)));
        }
    };

    const getStatusColor = (status) => {
        switch (status) {
            case 'completed': return '#27ae60';
            case 'in_progress': return '#3498db';
            case 'pending': return '#f39c12';
            default: return '#95a5a6';
        }
    };

    const getStatusText = (status) => {
        switch (status) {
            case 'completed': return 'Выполнен';
            case 'in_progress': return 'В процессе';
            case 'pending': return 'Ожидает';
            default: return status;
        }
    };

    const handleDetailedView = (courier) => {
        setDetailedView(courier);
    };

    const handleCloseDetailedView = () => {
        setDetailedView(null);
    };

    const addComment = (courierId) => {
        if (newComment.trim()) {
            const updatedComments = { ...comments };
            if (!updatedComments[courierId]) {
                updatedComments[courierId] = [];
            }
            updatedComments[courierId].push({
                id: Date.now(),
                author: 'Администратор',
                text: newComment,
                date: new Date().toISOString().split('T')[0]
            });
            setComments(updatedComments);
            setNewComment('');
        }
    };

    const deleteComment = (courierId, commentId) => {
        const updatedComments = { ...comments };
        if (updatedComments[courierId]) {
            updatedComments[courierId] = updatedComments[courierId].filter(c => c.id !== commentId);
            setComments(updatedComments);
        }
    };

    const editComment = (courierId, commentId, newText) => {
        const updatedComments = { ...comments };
        if (updatedComments[courierId]) {
            const commentIndex = updatedComments[courierId].findIndex(c => c.id === commentId);
            if (commentIndex !== -1) {
                updatedComments[courierId][commentIndex].text = newText;
                setComments(updatedComments);
            }
        }
    };

    const getCourierComments = (courierId) => {
        return comments[courierId] || [];
    };

    if (detailedView) {
        return (
            <div className="detailed-view">
                <div className="panel-header">
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <h2>Детальный отчет: {detailedView.name}</h2>
                        <button className="btn btn-outline-blue" onClick={handleCloseDetailedView}>
                            ✕ Закрыть
                        </button>
                    </div>
                </div>

                <div className="panel-content">
                    <div className="panel-grid">
                        <div className="panel-card">
                            <h3>📊 Основная статистика</h3>
                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                                <div>
                                    <strong>Общий рейтинг:</strong> {detailedView.stats.rating} ⭐
                                </div>
                                <div>
                                    <strong>Эффективность:</strong> {detailedView.stats.efficiency}
                                </div>
                                <div>
                                    <strong>Всего заказов:</strong> {detailedView.stats.totalOrders}
                                </div>
                                <div>
                                    <strong>Выполнено:</strong> {detailedView.stats.completedOrders}
                                </div>
                                <div>
                                    <strong>Общий путь:</strong> {detailedView.stats.totalDistance}
                                </div>
                                <div>
                                    <strong>Среднее время:</strong> {detailedView.stats.avgDeliveryTime}
                                </div>
                            </div>
                        </div>

                        <div className="panel-card">
                            <h3>📈 За эту неделю</h3>
                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '1rem', textAlign: 'center' }}>
                                <div>
                                    <div style={{ fontSize: '1.5rem', fontWeight: 'bold', color: '#3498db' }}>
                                        {detailedView.stats.thisWeek.orders}
                                    </div>
                                    <div style={{ fontSize: '0.9rem', color: '#7f8c8d' }}>Заказы</div>
                                </div>
                                <div>
                                    <div style={{ fontSize: '1.5rem', fontWeight: 'bold', color: '#27ae60' }}>
                                        {detailedView.stats.thisWeek.completed}
                                    </div>
                                    <div style={{ fontSize: '0.9rem', color: '#7f8c8d' }}>Выполнено</div>
                                </div>
                                <div>
                                    <div style={{ fontSize: '1.5rem', fontWeight: 'bold', color: '#e74c3c' }}>
                                        {detailedView.stats.thisWeek.issues}
                                    </div>
                                    <div style={{ fontSize: '0.9rem', color: '#7f8c8d' }}>Проблемы</div>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="panel-card" style={{ marginTop: '2rem' }}>
                        <h3>📋 Последняя активность</h3>
                        <div className="table-container">
                            <table className="table">
                                <thead>
                                    <tr>
                                        <th>ID заказа</th>
                                        <th>Статус</th>
                                        <th>Время</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {detailedView.recentActivity.map((activity, index) => (
                                        <tr key={index}>
                                            <td>{activity.orderId}</td>
                                            <td>
                                                <span style={{
                                                    color: getStatusColor(activity.status),
                                                    fontWeight: 'bold'
                                                }}>
                                                    {getStatusText(activity.status)}
                                                </span>
                                            </td>
                                            <td>{activity.time}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>

                    <div className="panel-card" style={{ marginTop: '2rem' }}>
                        <h3>💬 Комментарии и отзывы</h3>
                        <div className="comments-section">
                            {getCourierComments(detailedView.id).map(comment => (
                                <div key={comment.id} className="comment-item">
                                    <div className="comment-header">
                                        <span className="comment-author">{comment.author}</span>
                                        <span className="comment-date">{comment.date}</span>
                                    </div>
                                    <p>{comment.text}</p>
                                    <div className="comment-actions">
                                        <button
                                            className="btn btn-outline-blue"
                                            onClick={() => {
                                                const newText = prompt('Редактировать комментарий:', comment.text);
                                                if (newText !== null) {
                                                    editComment(detailedView.id, comment.id, newText);
                                                }
                                            }}
                                        >
                                            ✏️ Редактировать
                                        </button>
                                        <button
                                            className="btn btn-danger"
                                            onClick={() => deleteComment(detailedView.id, comment.id)}
                                        >
                                            🗑️ Удалить
                                        </button>
                                    </div>
                                </div>
                            ))}

                            <div style={{ marginTop: '1rem' }}>
                                <textarea
                                    value={newComment}
                                    onChange={(e) => setNewComment(e.target.value)}
                                    placeholder="Добавить новый комментарий..."
                                    style={{
                                        width: '100%',
                                        padding: '0.75rem',
                                        border: '2px solid #e1e8ed',
                                        borderRadius: '6px',
                                        marginBottom: '0.5rem',
                                        minHeight: '80px'
                                    }}
                                />
                                <button
                                    className="btn btn-outline-blue"
                                    onClick={() => addComment(detailedView.id)}
                                    disabled={!newComment.trim()}
                                >
                                    ➕ Добавить комментарий
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                <h3>Отчеты по курьерам</h3>
                <div style={{ display: 'flex', gap: '1rem' }}>
                    <select
                        value={selectedCourier}
                        onChange={(e) => setSelectedCourier(e.target.value)}
                        style={{ padding: '0.5rem', borderRadius: '4px', border: '1px solid #ddd' }}
                    >
                        <option value="all">Все курьеры</option>
                        {couriers.map(courier => (
                            <option key={courier.id} value={courier.id}>{courier.name}</option>
                        ))}
                    </select>
                    <select
                        value={timeRange}
                        onChange={(e) => setTimeRange(e.target.value)}
                        style={{ padding: '0.5rem', borderRadius: '4px', border: '1px solid #ddd' }}
                    >
                        <option value="day">За день</option>
                        <option value="week">За неделю</option>
                        <option value="month">За месяц</option>
                    </select>
                </div>
            </div>

            <div className="panel-grid">
                {couriers.map(courier => (
                    <div key={courier.id} className="panel-card">
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', marginBottom: '1rem' }}>
                            <div>
                                <h4>{courier.name}</h4>
                                <p style={{ color: '#7f8c8d', margin: 0 }}>{courier.email}</p>
                                <p style={{ color: '#7f8c8d', margin: 0 }}>{courier.phone}</p>
                            </div>
                            <div style={{ textAlign: 'right' }}>
                                <div style={{
                                    fontSize: '1.5rem',
                                    fontWeight: 'bold',
                                    color: '#3498db'
                                }}>
                                    {courier.stats.rating} ⭐
                                </div>
                                <div style={{ color: '#7f8c8d', fontSize: '0.8rem' }}>
                                    Рейтинг
                                </div>
                            </div>
                        </div>

                        <div style={{ marginBottom: '1rem' }}>
                            <h5>Общая статистика</h5>
                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.5rem' }}>
                                <div>
                                    <strong>Всего заказов:</strong> {courier.stats.totalOrders}
                                </div>
                                <div>
                                    <strong>Выполнено:</strong> {courier.stats.completedOrders}
                                </div>
                                <div>
                                    <strong>Эффективность:</strong> {courier.stats.efficiency}
                                </div>
                                <div>
                                    <strong>Общий путь:</strong> {courier.stats.totalDistance}
                                </div>
                                <div>
                                    <strong>Среднее время:</strong> {courier.stats.avgDeliveryTime}
                                </div>
                            </div>
                        </div>

                        <div style={{ marginBottom: '1rem' }}>
                            <h5>За эту неделю</h5>
                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '0.5rem', textAlign: 'center' }}>
                                <div>
                                    <div style={{ fontSize: '1.2rem', fontWeight: 'bold', color: '#3498db' }}>
                                        {courier.stats.thisWeek.orders}
                                    </div>
                                    <div style={{ fontSize: '0.8rem', color: '#7f8c8d' }}>Заказы</div>
                                </div>
                                <div>
                                    <div style={{ fontSize: '1.2rem', fontWeight: 'bold', color: '#27ae60' }}>
                                        {courier.stats.thisWeek.completed}
                                    </div>
                                    <div style={{ fontSize: '0.8rem', color: '#7f8c8d' }}>Выполнено</div>
                                </div>
                                <div>
                                    <div style={{ fontSize: '1.2rem', fontWeight: 'bold', color: '#e74c3c' }}>
                                        {courier.stats.thisWeek.issues}
                                    </div>
                                    <div style={{ fontSize: '0.8rem', color: '#7f8c8d' }}>Проблемы</div>
                                </div>
                            </div>
                        </div>

                        <div style={{ marginBottom: '1rem' }}>
                            <h5>Последняя активность</h5>
                            {courier.recentActivity.slice(0, 2).map((activity, index) => (
                                <div key={index} style={{
                                    display: 'flex',
                                    justifyContent: 'space-between',
                                    alignItems: 'center',
                                    padding: '0.5rem',
                                    background: '#f8f9fa',
                                    borderRadius: '4px',
                                    marginBottom: '0.25rem'
                                }}>
                                    <span style={{ fontWeight: 'bold' }}>{activity.orderId}</span>
                                    <span style={{
                                        color: getStatusColor(activity.status),
                                        fontWeight: 'bold',
                                        fontSize: '0.8rem'
                                    }}>
                                        {getStatusText(activity.status)}
                                    </span>
                                    <span style={{ color: '#7f8c8d', fontSize: '0.8rem' }}>
                                        {activity.time}
                                    </span>
                                </div>
                            ))}
                        </div>

                        <div className="action-buttons">
                            <button
                                className="btn btn-outline-blue"
                                onClick={() => handleDetailedView(courier)}
                            >
                                📋 Детальный отчет
                            </button>
                            <button
                                className="btn btn-success"
                                onClick={() => {
                                    const comment = prompt('Добавить комментарий к курьеру:');
                                    if (comment) {
                                        addComment(courier.id);
                                    }
                                }}
                            >
                                💬 Комментарий
                            </button>
                        </div>
                    </div>
                ))}
            </div>

            {couriers.length === 0 && (
                <div style={{ textAlign: 'center', padding: '2rem', color: '#7f8c8d' }}>
                    Данные по курьерам не найдены
                </div>
            )}
        </div>
    );
};

export default CourierReports;