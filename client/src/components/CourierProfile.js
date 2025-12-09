import React, { useState } from 'react';

const CourierProfile = ({ user, onUpdate }) => {
    const [showForm, setShowForm] = useState(false);
    const [formData, setFormData] = useState({
        firstName: user.profile.firstName,
        lastName: user.profile.lastName,
        phone: user.profile.phone
    });
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);

        try {
            const token = localStorage.getItem('token');
            const response = await fetch(`http://localhost:5000/api/users/${user._id}`, {
                method: 'PUT',
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(formData)
            });

            if (response.ok) {
                setShowForm(false);
                onUpdate(); // Обновляем данные пользователя
            }
        } catch (error) {
            console.error('Ошибка обновления профиля:', error);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                <h3>Профиль курьера</h3>
                <button
                    className="btn btn-outline-blue"
                    onClick={() => setShowForm(true)}
                >
                    ✏️ Редактировать профиль
                </button>
            </div>

            <div className="panel-grid">
                <div className="panel-card">
                    <h4>Основная информация</h4>
                    <p><strong>Имя:</strong> {user.profile.firstName} {user.profile.lastName}</p>
                    <p><strong>Email:</strong> {user.email}</p>
                    <p><strong>Телефон:</strong> {user.profile.phone}</p>
                    <p><strong>Роль:</strong> Курьер</p>
                </div>

                <div className="panel-card">
                    <h4>Статистика</h4>
                    <p><strong>Статус:</strong> {user.isActive ? '🟢 Активен' : '🔴 Неактивен'}</p>
                    <p><strong>Дата регистрации:</strong> {new Date(user.createdAt).toLocaleDateString()}</p>
                </div>
            </div>

            {showForm && (
                <div className="modal-overlay">
                    <div className="modal-content">
                        <button className="modal-close" onClick={() => setShowForm(false)}>✕</button>
                        <h3>Редактирование профиля</h3>
                        <form onSubmit={handleSubmit} className="auth-form">
                            <div className="form-row">
                                <div className="form-group">
                                    <label>Имя:</label>
                                    <input
                                        type="text"
                                        value={formData.firstName}
                                        onChange={(e) => setFormData({ ...formData, firstName: e.target.value })}
                                        required
                                    />
                                </div>
                                <div className="form-group">
                                    <label>Фамилия:</label>
                                    <input
                                        type="text"
                                        value={formData.lastName}
                                        onChange={(e) => setFormData({ ...formData, lastName: e.target.value })}
                                        required
                                    />
                                </div>
                            </div>

                            <div className="form-group">
                                <label>Телефон:</label>
                                <input
                                    type="tel"
                                    value={formData.phone}
                                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                                    required
                                />
                            </div>

                            <div className="action-buttons">
                                <button type="submit" disabled={loading} className="btn btn-primary">
                                    {loading ? 'Сохранение...' : '💾 Сохранить изменения'}
                                </button>
                                <button
                                    type="button"
                                    className="btn btn-outline-blue"
                                    onClick={() => setShowForm(false)}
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

export default CourierProfile;