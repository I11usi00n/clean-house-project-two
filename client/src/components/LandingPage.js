import React, { useState, useEffect } from 'react';
import './LandingPage.css';

const LandingPage = ({ onSwitchToAuth }) => {
    const [currentReview, setCurrentReview] = useState(0);
    const [isAnimating, setIsAnimating] = useState(false);

    const reviews = [
        {
            id: 1,
            name: "Анна Петрова",
            text: "Очень удобный сервис! Заказываю вынос мусора регулярно, всегда вовремя и аккуратно. Особенно нравится возможность выбора времени - курьеры приезжают именно тогда, когда мне удобно.",
            rating: 5
        },
        {
            id: 2,
            name: "Игорь Смирнов",
            text: "Быстро и качественно! Пользуюсь премиум подпиской уже 3 месяца. За это время ни разу не было нареканий. Цены адекватные, сервис на высоте.",
            rating: 5
        },
        {
            id: 3,
            name: "Мария Ковалева",
            text: "Отличный сервис для занятых людей. Больше не нужно думать о выносе мусора - всё происходит автоматически по расписанию. Очень рекомендую!",
            rating: 5
        },
        {
            id: 4,
            name: "Дмитрий Иванов",
            text: "Пользуюсь базовой подпиской, полностью устраивает. Заказываю раз в неделю, всегда приезжают вовремя. Цена более чем reasonable.",
            rating: 4
        }
    ];

    const advantages = [
        {
            icon: "🚚",
            title: "Быстрый вынос",
            description: "Курьеры приезжают в удобное для вас время. Среднее время ожидания - 15-30 минут"
        },
        {
            icon: "💰",
            title: "Доступные цены",
            description: "От 5 BYN за разовый вывоз или выгодные подписки от 15 BYN в месяц"
        },
        {
            icon: "🌱",
            title: "Экологично",
            description: "Сортируем и правильно утилизируем отходы. Заботимся о природе вместе с вами"
        },
        {
            icon: "📱",
            title: "Удобно",
            description: "Всё управление через сайт. Простой и интуитивный интерфейс"
        },
        {
            icon: "⏰",
            title: "24/7",
            description: "Работаем круглосуточно. Вы можете оформить заказ в любое удобное время"
        },
        {
            icon: "🛡️",
            title: "Надежно",
            description: "Все курьеры проходят проверку и обучение. Гарантия качества обслуживания"
        }
    ];

    const subscriptions = [
        {
            name: "Базовая",
            price: "15",
            period: "месяц",
            features: [
                "1 вывоз в неделю",
                "Базовая сортировка отходов",
                "Уведомления в приложении",
                "Поддержка 24/7",
                "Отмена заказа за 2 часа"
            ],
            featured: false
        },
        {
            name: "Люкс",
            price: "35",
            period: "месяц",
            features: [
                "3 вывоза в неделю",
                "Расширенная сортировка",
                "Приоритетное обслуживание",
                "Личный менеджер",
                "Отмена заказа за 1 час",
                "Статистика вывоза"
            ],
            featured: true
        },
        {
            name: "Премиум",
            price: "65",
            period: "месяц",
            features: [
                "Неограниченное количество вывозов",
                "Полная сортировка и утилизация",
                "VIP обслуживание",
                "Персональный координатор",
                "Мгновенная отмена",
                "Расширенная статистика",
                "Скидки на дополнительные услуги"
            ],
            featured: false
        }
    ];

    const steps = [
        {
            number: "1",
            title: "Выберите подписку",
            description: "Подберите подходящий тарифный план для ваших потребностей"
        },
        {
            number: "2",
            title: "Настройте расписание",
            description: "Укажите удобное время для регулярного вывоза отходов"
        },
        {
            number: "3",
            title: "Ожидайте курьера",
            description: "Наш специалист приедет точно в назначенное время"
        },
        {
            number: "4",
            title: "Наслаждайтесь чистотой",
            description: "Ваш дом всегда будет чистым и ухоженным"
        }
    ];

    const nextReview = () => {
        if (isAnimating) return;
        setIsAnimating(true);
        setTimeout(() => {
            setCurrentReview((prev) => (prev + 1) % reviews.length);
            setIsAnimating(false);
        }, 500);
    };

    const prevReview = () => {
        if (isAnimating) return;
        setIsAnimating(true);
        setTimeout(() => {
            setCurrentReview((prev) => (prev - 1 + reviews.length) % reviews.length);
            setIsAnimating(false);
        }, 500);
    };

    useEffect(() => {
        const interval = setInterval(() => {
            nextReview();
        }, 5000);
        return () => clearInterval(interval);
    }, []);

    return (
        <div className="landing-page">
            {/* Хедер */}
            <header className="landing-header">
                <div className="container">
                    <div className="header-content">
                        <div className="logo">
                            <h1>♻️ CleanHouse</h1>
                        </div>
                        <nav className="header-nav">
                            <button onClick={() => onSwitchToAuth('login')} className="btn btn-outline">
                                Войти
                            </button>
                            <button onClick={() => onSwitchToAuth('register')} className="btn btn-primary">
                                Зарегистрироваться
                            </button>
                        </nav>
                    </div>
                </div>
            </header>

            <section className="hero-section">
                <div className="container">
                    <div className="hero-content">
                        <h1>Чистый Дом - Чистый Город</h1>
                        <p className="hero-subtitle">
                            Современный сервис регулярного вывоза отходов в Минске.
                            Забудьте о проблемах с мусором - мы позаботимся о чистоте вашего дома,
                            чтобы вы могли наслаждаться жизнью без хлопот
                        </p>
                        <div className="hero-buttons">
                            <button
                                onClick={() => onSwitchToAuth('register')}
                                className="btn btn-primary btn-large"
                            >
                                🚀 Начать использовать бесплатно
                            </button>
                        </div>
                    </div>
                </div>
                <div classname = "stats-section">
                <div className="container">
                    <div className="stats-grid">
                        <div className="stat-item">
                            <span className="stat-number">5000+</span>
                            <span className="stat-label">Довольных клиентов</span>
                        </div>
                        <div className="stat-item">
                            <span className="stat-number">50,000+</span>
                            <span className="stat-label">Вывезено отходов</span>
                        </div>
                        <div className="stat-item">
                            <span className="stat-number">98%</span>
                            <span className="stat-label">Положительных отзывов</span>
                        </div>
                        <div className="stat-item">
                            <span className="stat-number">24/7</span>
                            <span className="stat-label">Работаем круглосуточно</span>
                        </div>
                    </div>
                    </div>
                </div>
            </section>

            <section className="advantages-section">
                <div className="container">
                    <h2>Почему выбирают CleanHouse</h2>
                    <div className="advantages-grid">
                        {advantages.map((advantage, index) => (
                            <div key={index} className="advantage-card fade-in-up">
                                <div className="advantage-icon">{advantage.icon}</div>
                                <h3>{advantage.title}</h3>
                                <p>{advantage.description}</p>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            <section className="subscriptions-section">
                <div className="container">
                    <h2>Выберите свою подписку</h2>
                    <div className="subscriptions-grid">
                        <div className="subscription-card fade-in-up">
                            <h3 className="subscription-name">Базовая</h3>
                            <div className="subscription-price">
                                5 BYN
                                <span className="subscription-period">/месяц</span>
                            </div>
                            <ul className="subscription-features">
                                <li>7 заказов в месяц</li>
                                <li>Стандартное время вывоза</li>
                                <li>Базовая поддержка</li>
                                <li>Отмена за 2 часа</li>
                                <li>Уведомления в приложении</li>
                            </ul>
                            <button
                                onClick={() => onSwitchToAuth('register')}
                                className="btn btn-outline btn-large"
                            >
                                Выбрать тариф
                            </button>
                        </div>

                        <div className="subscription-card featured fade-in-up">
                            <div className="subscription-badge">ПОПУЛЯРНЫЙ</div>
                            <h3 className="subscription-name">Люкс</h3>
                            <div className="subscription-price">
                                10 BYN
                                <span className="subscription-period">/месяц</span>
                            </div>
                            <ul className="subscription-features">
                                <li>30 заказов в месяц (≈1 в день)</li>
                                <li>Любое время вывоза</li>
                                <li>Приоритетная поддержка</li>
                                <li>Быстрый вывоз</li>
                                <li>Отмена за 1 час</li>
                                <li>Статистика вывоза</li>
                            </ul>
                            <button
                                onClick={() => onSwitchToAuth('register')}
                                className="btn btn-primary btn-large"
                            >
                                🔥 Выбрать тариф
                            </button>
                        </div>

                        <div className="subscription-card fade-in-up">
                            <h3 className="subscription-name">Премиум</h3>
                            <div className="subscription-price">
                                20 BYN
                                <span className="subscription-period">/месяц</span>
                            </div>
                            <ul className="subscription-features">
                                <li>100 заказов в месяц (≈3 в день)</li>
                                <li>Любое время вывоза 24/7</li>
                                <li>Мгновенный вывоз</li>
                                <li>Персональный менеджер</li>
                                <li>VIP поддержка</li>
                                <li>Мгновенная отмена</li>
                                <li>Расширенная статистика</li>
                            </ul>
                            <button
                                onClick={() => onSwitchToAuth('register')}
                                className="btn btn-outline btn-large"
                            >
                                Выбрать тариф
                            </button>
                        </div>
                    </div>

                    <div style={{ textAlign: 'center', marginTop: '3rem', color: '#666' }}>
                        <p style={{ fontSize: '1.1rem', lineHeight: '1.6' }}>
                            💡 <strong>Все подписки действуют 30 дней</strong> •
                            🔄 <strong>Можно отменить в любой момент</strong> •
                            🚚 <strong>Первый заказ бесплатно при регистрации</strong>
                        </p>
                    </div>
                </div>
            </section>

            <section className="how-it-works">
                <div className="container">
                    <h2>Как работает наш сервис</h2>
                    <div className="steps-grid">
                        {steps.map((step, index) => (
                            <div key={index} className="step-card slide-in">
                                <div className="step-number">{step.number}</div>
                                <h3>{step.title}</h3>
                                <p>{step.description}</p>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            <section className="reviews-section">
                <div className="container">
                    <h2>Что говорят наши клиенты</h2>
                    <div className="reviews-container">
                        <button className="review-nav-btn" onClick={prevReview}>‹</button>

                        <div className="review-slider">
                            <div className="review-track">
                                {reviews.map((review, index) => (
                                    <div
                                        key={review.id}
                                        className={`review-card ${index === currentReview ? 'active' : ''} ${isAnimating && index === currentReview ? 'exiting' : ''}`}
                                    >
                                        <div className="review-rating">
                                            {'⭐'.repeat(review.rating)}
                                        </div>
                                        <p className="review-text">"{review.text}"</p>
                                        <p className="review-author">— {review.name}</p>
                                    </div>
                                ))}
                            </div>
                        </div>

                        <button className="review-nav-btn" onClick={nextReview}>›</button>
                    </div>
                </div>
            </section>

            <section className="cta-section">
                <div className="container">
                    <div className="cta-content">
                        <h2>Готовы начать?</h2>
                        <p>
                            Присоединяйтесь к тысячам довольных клиентов в Минске,
                            которые уже забыли о проблемах с выносом мусора
                        </p>
                        <button
                            onClick={() => onSwitchToAuth('register')}
                            className="btn btn-primary btn-large"
                        >
                            Начать сейчас!
                        </button>
                    </div>
                </div>
            </section>

            <footer className="landing-footer">
                <div className="container">
                    <div className="footer-content">
                        <div className="footer-section">
                            <h3>CleanHouse</h3>
                            <p>Современный сервис вывоза отходов для жителей Минска. Чистота и комфорт вашего дома - наша забота.</p>
                        </div>
                        <div className="footer-section">
                            <h3>Контакты</h3>
                            <p>📞 +375 (29) 123-45-67</p>
                            <p>✉️ info@cleanhouse.by</p>
                            <p>📍 Минск, ул. Чистая, 15</p>
                        </div>
                        <div className="footer-section">
                            <h3>Подписки</h3>
                            <p>Базовая - 15 BYN/мес</p>
                            <p>Люкс - 35 BYN/мес</p>
                            <p>Премиум - 65 BYN/мес</p>
                        </div>
                    </div>
                    <div className="footer-bottom">
                        <p>&copy; 2025 CleanHouse. Все права защищены. Сделано с ❤️ для чистого будущего</p>
                    </div>
                </div>
            </footer>
        </div>
    );
};

export default LandingPage;