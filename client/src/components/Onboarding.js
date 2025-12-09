import React, { useState, useEffect } from 'react';

const Onboarding = ({ onComplete }) => {
    const [currentStep, setCurrentStep] = useState(0);
    const [showOnboarding, setShowOnboarding] = useState(false);

    useEffect(() => {
        // Для тестирования - всегда показываем онбординг
        setShowOnboarding(true);

        // В реальном приложении используйте это:
        // const onboardingShown = localStorage.getItem('onboarding_shown');
        // if (!onboardingShown) {
        //     setShowOnboarding(true);
        // }
    }, []);

    const steps = [
        {
            title: "👋 Добро пожаловать!",
            content: "Мы рады приветствовать вас в сервисе выноса мусора CleanHouse! Здесь вы можете легко заказывать регулярный или разовый вынос отходов.",
            image: "🎯"
        },
        {
            title: "💳 Выберите подписку",
            content: "Для регулярного выноса мусора выберите подписку или вы можете выбрать разовый вынос мусора за 5 BYN.",
            image: "📦"
        },
        {
            title: "🗑️ Создавайте заказы",
            content: "После активации подписки вы можете создавать заказы на вынос мусора. Указывайте адрес, время и особые пожелания.",
            image: "🚚"
        },
        {
            title: "⭐ Оценивайте работу",
            content: "После выполнения заказа не забудьте оценить работу курьера. Ваши отзывы помогают нам становиться лучше!",
            image: "⭐"
        }
    ];

    const handleNext = () => {
        if (currentStep < steps.length - 1) {
            setCurrentStep(currentStep + 1);
        } else {
            completeOnboarding();
        }
    };

    const handlePrev = () => {
        if (currentStep > 0) {
            setCurrentStep(currentStep - 1);
        }
    };

    const completeOnboarding = () => {
        // Сохраняем, что онбординг был показан
        localStorage.setItem('onboarding_shown', 'true');
        setShowOnboarding(false);
        if (onComplete) onComplete();
    };

    const handleSkip = () => {
        completeOnboarding();
    };

    // Для полного сброса онбординга (используйте в консоли браузера)
    // localStorage.removeItem('onboarding_shown');

    if (!showOnboarding) {
        return null;
    }

    return (
        <div className="modal-overlay" style={{
            zIndex: 10000,
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            backgroundColor: 'rgba(0, 0, 0, 0.8)',
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center'
        }}>
            <div className="modal-content" style={{
                maxWidth: '500px',
                textAlign: 'center',
                background: 'white',
                padding: '2rem',
                borderRadius: '12px',
                boxShadow: '0 10px 30px rgba(0, 0, 0, 0.3)'
            }}>
                <div style={{ fontSize: '4rem', marginBottom: '1rem' }}>
                    {steps[currentStep].image}
                </div>

                <h2 style={{ color: '#2c3e50', marginBottom: '1rem' }}>
                    {steps[currentStep].title}
                </h2>

                <p style={{
                    fontSize: '1.1rem',
                    lineHeight: '1.6',
                    marginBottom: '2rem',
                    color: '#555'
                }}>
                    {steps[currentStep].content}
                </p>

                <div style={{
                    display: 'flex',
                    justifyContent: 'center',
                    gap: '0.5rem',
                    marginBottom: '1.5rem'
                }}>
                    {steps.map((_, index) => (
                        <div
                            key={index}
                            style={{
                                width: '12px',
                                height: '12px',
                                borderRadius: '50%',
                                background: index === currentStep ? '#3498db' : '#ddd',
                                transition: 'background 0.3s'
                            }}
                        />
                    ))}
                </div>

                <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center' }}>
                    {currentStep > 0 && (
                        <button
                            style={{
                                padding: '0.75rem 1.5rem',
                                border: '2px solid #3498db',
                                background: 'white',
                                color: '#3498db',
                                borderRadius: '6px',
                                cursor: 'pointer',
                                fontWeight: '600'
                            }}
                            onClick={handlePrev}
                        >
                            ◀ Назад
                        </button>
                    )}

                    <button
                        style={{
                            padding: '0.75rem 1.5rem',
                            background: '#3498db',
                            color: 'white',
                            border: 'none',
                            borderRadius: '6px',
                            cursor: 'pointer',
                            fontWeight: '600'
                        }}
                        onClick={handleNext}
                    >
                        {currentStep === steps.length - 1 ? '🎉 Начать!' : 'Далее ▶'}
                    </button>

                    {currentStep < steps.length - 1 && (
                        <button
                            style={{
                                padding: '0.75rem 1.5rem',
                                background: '#95a5a6',
                                color: 'white',
                                border: 'none',
                                borderRadius: '6px',
                                cursor: 'pointer',
                                fontWeight: '600'
                            }}
                            onClick={handleSkip}
                        >
                            Пропустить
                        </button>
                    )}
                </div>
            </div>
        </div>
    );
};

export default Onboarding;