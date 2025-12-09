import React, { useState, useEffect } from 'react';
import UserManagement from './UserManagement';
import SubscriptionManagement from './SubscriptionManagement';
import OrderManagement from './OrderManagement';
import Reports from './Reports';
import CourierReports from './CourierReports';
import AdminDashboard from './AdminDashboard';

const AdminPanel = () => {
    const [activeTab, setActiveTab] = useState('dashboard');
    const [stats, setStats] = useState(null);

    useEffect(() => {
        fetchStats();
    }, []);

    const fetchStats = async () => {
        try {
            const token = localStorage.getItem('token');
            const response = await fetch('http://localhost:5000/api/users/stats', {
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            });

            if (response.ok) {
                const data = await response.json();
                setStats(data);
            }
        } catch (error) {
            console.error('Ошибка загрузки статистики:', error);
        }
    };

    const handleCreateSubscription = () => {
        setActiveTab('subscriptions');
        setTimeout(() => {
            const subscriptionManagement = document.querySelector('.subscription-management');
            if (subscriptionManagement) {
                subscriptionManagement.scrollIntoView({ behavior: 'smooth' });
            }
        }, 100);
    };

    const handleViewOrders = () => {
        setActiveTab('orders');
    };

    const handleViewReports = () => {
        setActiveTab('reports');
    };

    const renderContent = () => {
        switch (activeTab) {
            case 'dashboard':
                return (
                    <AdminDashboard
                        stats={stats}
                        onCreateSubscription={handleCreateSubscription}
                        onViewOrders={handleViewOrders}
                        onViewReports={handleViewReports}
                    />
                );
            case 'users':
                return <UserManagement />;
            case 'subscriptions':
                return <SubscriptionManagement />;
            case 'orders':
                return <OrderManagement />;
            case 'reports':
                return <Reports />;
            case 'courier-reports':
                return <CourierReports />;
            default:
                return (
                    <AdminDashboard
                        stats={stats}
                        onCreateSubscription={handleCreateSubscription}
                        onViewOrders={handleViewOrders}
                        onViewReports={handleViewReports}
                    />
                );
        }
    };

    return (
        <div className="admin-panel">
            <div className="panel-header">
                <h2>Панель администратора</h2>
                <nav className="admin-nav">
                    <button
                        className={`nav-btn ${activeTab === 'dashboard' ? 'active' : ''}`}
                        onClick={() => setActiveTab('dashboard')}
                    >
                        📊 Дашборд
                    </button>
                    <button
                        className={`nav-btn ${activeTab === 'users' ? 'active' : ''}`}
                        onClick={() => setActiveTab('users')}
                    >
                        👥 Пользователи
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
                        📦 Заказы
                    </button>
                    <button
                        className={`nav-btn ${activeTab === 'courier-reports' ? 'active' : ''}`}
                        onClick={() => setActiveTab('courier-reports')}
                    >
                        📋 Отчеты курьеров
                    </button>
                    <button
                        className={`nav-btn ${activeTab === 'reports' ? 'active' : ''}`}
                        onClick={() => setActiveTab('reports')}
                    >
                        📈 Общие отчеты
                    </button>
                </nav>
            </div>

            <div className="panel-content">
                {renderContent()}
            </div>
        </div>
    );
};

export default AdminPanel;