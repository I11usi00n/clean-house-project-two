import React, { useState } from 'react';

const PromoCodeSystem = ({ order, user }) => {
    const [showPromoForm, setShowPromoForm] = useState(false);
    const [promoData, setPromoData] = useState({
        code: `PROMO${Date.now().toString(36).toUpperCase()}`,
        discount: 5,
        type: 'free_order',
        expiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]
    });

    const generatePromoCode = async () => {
        try {
            const token = localStorage.getItem('token');
            const response = await fetch('http://localhost:5000/api/promo-codes', {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    ...promoData,
                    client: user._id,
                    reason: `Компенсация за низкую оценку заказа ${order._id}`,
                    order: order._id
                })
            });

            if (response.ok) {
                const data = await response.json();
                alert(`Промокод создан: ${data.promoCode.code}\nСкидка: ${data.promoCode.discount} BYN`);
                setShowPromoForm(false);
            }
        } catch (error) {
            console.error('Ошибка создания промокода:', error);
            alert('Ошибка создания промокода');
        }
    };

    if (order.clientRating !== 1) return null;

    return (
        <div style={{ marginTop: '1rem', padding: '1rem', background: '#fff3cd', border: '1px solid #ffeaa7' }}>
            <h4 style={{ color: '#856404', marginBottom: '0.5rem' }}>⚠️ Низкая оценка заказа</h4>
            <p style={{ color: '#856404', marginBottom: '1rem' }}>
                Клиент поставил низкую оценку. Предложите компенсацию.
            </p>
            <button 
                className="btn btn-warning"
                onClick={() => setShowPromoForm(true)}
            >
                🎁 Отправить промокод
            </button>

            {showPromoForm && (
                <div className="modal-overlay">
                    <div className="modal-content">
                        <button className="modal-close" onClick={() => setShowPromoForm(false)}>✕</button>
                        <h3>Создание промокода</h3>
                        
                        <div className="auth-form">
                            <div className="form-group">
                                <label>Промокод:</label>
                                <input
                                    type="text"
                                    value={promoData.code}
                                    onChange={(e) => setPromoData({...promoData, code: e.target.value})}
                                    style={{ fontFamily: 'monospace' }}
                                />
                            </div>

                            <div className="form-group">
                                <label>Тип компенсации:</label>
                                <select
                                    value={promoData.type}
                                    onChange={(e) => setPromoData({...promoData, type: e.target.value})}
                                >
                                    <option value="free_order">Бесплатный вывоз</option>
                                    <option value="discount">Скидка 5 BYN</option>
                                </select>
                            </div>

                            <div className="form-group">
                                <label>Срок действия:</label>
                                <input
                                    type="date"
                                    value={promoData.expiresAt}
                                    onChange={(e) => setPromoData({...promoData, expiresAt: e.target.value})}
                                />
                            </div>

                            <div className="action-buttons">
                                <button 
                                    className="btn btn-primary"
                                    onClick={generatePromoCode}
                                >
                                    🎁 Создать промокод
                                </button>
                                <button 
                                    className="btn btn-outline-blue"
                                    onClick={() => setShowPromoForm(false)}
                                >
                                    ❌ Отмена
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default PromoCodeSystem;