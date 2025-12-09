import React from 'react';
import AdminPanel from './admin/AdminPanel';
import CourierPanel from './CourierPanel';
import ClientPanel from './ClientPanel';

const Dashboard = ({ user, onLogout }) => {
    const renderPanel = () => {
        switch (user.role) {
            case 'admin':
                return <AdminPanel />;
            case 'courier':
                return <CourierPanel user={user} />;
            case 'client':
                return <ClientPanel user={user} />;
            default:
                return <ClientPanel user={user} />;
        }
    };

    return (
        <div className="dashboard">
            <div className="dashboard-header">
                <div>
                    <h2>Добро пожаловать, {user.profile.firstName}!</h2>
                    <p style={{ color: '#7f8c8d', margin: 0 }}>
                        {user.role === 'admin' && 'Панель администратора'}
                        {user.role === 'courier' && 'Панель курьера'}
                        {user.role === 'client' && 'Панель клиента'}
                    </p>
                </div>
                <button onClick={onLogout} className="btn btn-secondary">
                    🚪 Выйти
                </button>
            </div>

            <div className="dashboard-content">
                {renderPanel()}
            </div>
        </div>
    );
};

export default Dashboard;