import React, { useState } from 'react';

const RatingModal = ({ order, onRate, onClose }) => {
    const [rating, setRating] = useState(0);
    const [comment, setComment] = useState('');
    const [hoverRating, setHoverRating] = useState(0);

    const handleSubmit = (e) => {
        e.preventDefault();
        if (rating === 0) {
            alert('Пожалуйста, выберите оценку');
            return;
        }
        onRate(order._id, rating, comment);
    };

    return (
        <div className="modal-overlay">
            <div className="modal-content">
                <button className="modal-close" onClick={onClose}>✕</button>
                <h3>Оцените заказ #{order._id.slice(-6)}</h3>
                
                <form onSubmit={handleSubmit} className="auth-form">
                    <div className="form-group">
                        <label>Оценка:</label>
                        <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '1rem' }}>
                            {[1, 2, 3, 4, 5].map((star) => (
                                <button
                                    key={star}
                                    type="button"
                                    className="star-button"
                                    onClick={() => setRating(star)}
                                    onMouseEnter={() => setHoverRating(star)}
                                    onMouseLeave={() => setHoverRating(0)}
                                    style={{
                                        background: 'none',
                                        border: 'none',
                                        fontSize: '2rem',
                                        cursor: 'pointer',
                                        color: (hoverRating || rating) >= star ? '#ffc107' : '#ddd',
                                        transition: 'color 0.2s'
                                    }}
                                >
                                    ★
                                </button>
                            ))}
                        </div>
                        <div style={{ textAlign: 'center', color: '#666' }}>
                            {rating === 0 ? 'Выберите оценку' : `Ваша оценка: ${rating} из 5`}
                        </div>
                    </div>

                    <div className="form-group">
                        <label>Комментарий:</label>
                        <textarea
                            value={comment}
                            onChange={(e) => setComment(e.target.value)}
                            placeholder="Оставьте ваш отзыв о работе курьера..."
                            rows="4"
                            style={{ width: '100%', padding: '0.5rem', border: '1px solid #ddd', borderRadius: '4px' }}
                        />
                    </div>

                    <div className="action-buttons">
                        <button 
                            type="submit" 
                            className="btn btn-primary"
                            disabled={rating === 0}
                        >
                            ⭐ Отправить оценку
                        </button>
                        <button
                            type="button"
                            className="btn btn-outline-blue"
                            onClick={onClose}
                        >
                            ❌ Отмена
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default RatingModal;