import React, { useState } from 'react';
import './Auth.css';

const Register = ({ onSwitchToLogin, onRegister }) => {
    const [selectedRole, setSelectedRole] = useState('client');
    const [formData, setFormData] = useState({
        email: '',
        password: '',
        firstName: '',
        lastName: '',
        phone: '',
        street: '',
        city: '',
        zipCode: ''
    });
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [showPassword, setShowPassword] = useState(false);

    const handleChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value
        });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError('');

        try {
            const endpoint = selectedRole === 'client'
                ? 'http://localhost:5000/api/auth/register/client'
                : 'http://localhost:5000/api/auth/register/courier';

            const requestBody = {
                email: formData.email,
                password: formData.password,
                firstName: formData.firstName,
                lastName: formData.lastName,
                phone: formData.phone
            };

            if (selectedRole === 'client') {
                requestBody.address = {
                    street: formData.street,
                    city: formData.city,
                    zipCode: formData.zipCode
                };
            }

            const response = await fetch(endpoint, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(requestBody),
            });

            const data = await response.json();

            if (response.ok) {
                localStorage.setItem('token', data.token);
                onRegister(data.user);
            } else {
                setError(data.message || 'Ошибка регистрации');
            }
        } catch (error) {
            setError('Ошибка соединения с сервером');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="auth-container">
            <h2>Регистрация</h2>

            <div className="role-selector">
                <div
                    className={`role-option ${selectedRole === 'client' ? 'selected' : ''}`}
                    onClick={() => setSelectedRole('client')}
                >
                    <h4>👤 Клиент</h4>
                    <p>Заказывайте вывоз отходов</p>
                </div>
                <div
                    className={`role-option ${selectedRole === 'courier' ? 'selected' : ''}`}
                    onClick={() => setSelectedRole('courier')}
                >
                    <h4>🚚 Курьер</h4>
                    <p>Выполняйте заказы</p>
                </div>
            </div>

            <form onSubmit={handleSubmit} className="auth-form">
                <div className="form-row">
                    <div className="form-group">
                        <label>Имя:</label>
                        <input
                            type="text"
                            name="firstName"
                            value={formData.firstName}
                            onChange={handleChange}
                            required
                            placeholder="Ваше имя"
                        />
                    </div>
                    <div className="form-group">
                        <label>Фамилия:</label>
                        <input
                            type="text"
                            name="lastName"
                            value={formData.lastName}
                            onChange={handleChange}
                            required
                            placeholder="Ваша фамилия"
                        />
                    </div>
                </div>

                <div className="form-group">
                    <label>Email:</label>
                    <input
                        type="email"
                        name="email"
                        value={formData.email}
                        onChange={handleChange}
                        required
                        placeholder="example@mail.com"
                    />
                </div>

                <div className="form-group">
                    <label>Телефон:</label>
                    <input
                        type="tel"
                        name="phone"
                        value={formData.phone}
                        onChange={handleChange}
                        required
                        placeholder="+375291234567"
                    />
                </div>

                <div className="form-group">
                    <label>Пароль:</label>
                    <div style={{ position: 'relative' }}>
                        <input
                            type={showPassword ? "text" : "password"}
                            name="password"
                            value={formData.password}
                            onChange={handleChange}
                            required
                            minLength="6"
                            placeholder="Не менее 6 символов"
                            style={{ paddingRight: '40px' }}
                        />
                        <button
                            type="button"
                            onClick={() => setShowPassword(!showPassword)}
                            style={{
                                position: 'absolute',
                                right: '10px',
                                top: '50%',
                                transform: 'translateY(-50%)',
                                background: 'none',
                                border: 'none',
                                cursor: 'pointer',
                                fontSize: '1.2rem'
                            }}
                        >
                            {showPassword ? '👁️' : '👁️‍🗨️'}
                        </button>
                    </div>
                </div>

                {selectedRole === 'client' && (
                    <>
                        <h3>Адрес для вывоза</h3>
                        <div className="form-group">
                            <label>Улица, дом:</label>
                            <input
                                type="text"
                                name="street"
                                value={formData.street}
                                onChange={handleChange}
                                placeholder="ул. Примерная, д. 1"
                            />
                        </div>

                        <div className="form-row">
                            <div className="form-group">
                                <label>Город:</label>
                                <input
                                    type="text"
                                    name="city"
                                    value={formData.city}
                                    onChange={handleChange}
                                    placeholder="Минск"
                                />
                            </div>
                            <div className="form-group">
                                <label>Индекс:</label>
                                <input
                                    type="text"
                                    name="zipCode"
                                    value={formData.zipCode}
                                    onChange={handleChange}
                                    placeholder="220000"
                                />
                            </div>
                        </div>
                    </>
                )}

                {error && <div className="error-message">{error}</div>}
                <button type="submit" disabled={loading} className="auth-button">
                    {loading ? 'Регистрация...' : `Зарегистрироваться как ${selectedRole === 'client' ? 'клиент' : 'курьер'}`}
                </button>
            </form>
            <p className="auth-switch">
                Уже есть аккаунт? <span onClick={onSwitchToLogin}>Войти</span>
            </p>
        </div>
    );
};

export default Register;