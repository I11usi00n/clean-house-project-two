import React, { useState, useEffect } from 'react';
import LandingPage from './components/LandingPage';
import Login from './components/Login';
import Register from './components/Register';
import Dashboard from './components/Dashboard';
import './App.css';

function App() {
    const [currentView, setCurrentView] = useState('landing');
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const token = localStorage.getItem('token');
        if (token) {
            fetchUserData(token);
        } else {
            setLoading(false);
        }
    }, []);

    const fetchUserData = async (token) => {
        try {
            const response = await fetch('http://localhost:5000/api/auth/me', {
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            });

            if (response.ok) {
                const data = await response.json();
                setUser(data.user);
                setCurrentView('dashboard');
            } else {
                localStorage.removeItem('token');
            }
        } catch (error) {
            console.error('Ошибка получения данных пользователя:', error);
            localStorage.removeItem('token');
        } finally {
            setLoading(false);
        }
    };

    const handleLogin = (userData) => {
        setUser(userData);
        setCurrentView('dashboard');
    };

    const handleRegister = (userData) => {
        setUser(userData);
        setCurrentView('dashboard');
    };

    const handleLogout = () => {
        localStorage.removeItem('token');
        setUser(null);
        setCurrentView('landing');
    };

    const switchToAuth = (view) => {
        setCurrentView(view);
    };

    const renderContent = () => {
        switch (currentView) {
            case 'landing':
                return <LandingPage onSwitchToAuth={switchToAuth} />;
            case 'login':
                return <Login onSwitchToRegister={() => setCurrentView('register')} onLogin={handleLogin} />;
            case 'register':
                return <Register onSwitchToLogin={() => setCurrentView('login')} onRegister={handleRegister} />;
            case 'dashboard':
                return <Dashboard user={user} onLogout={handleLogout} />;
            default:
                return <LandingPage onSwitchToAuth={switchToAuth} />;
        }
    };

    if (loading) {
        return (
            <div className="loading-container">
                <div>Загрузка...</div>
            </div>
        );
    }

    return (
        <div className="App">
            {currentView !== 'landing' && user && (
                <header className="App-header">
                    <h1>🌿 Чистый Дом</h1>
                    <div className="user-welcome">
                        Добро пожаловать, {user.profile.firstName}!
                    </div>
                </header>
            )}

            <main className="main-content">
                {renderContent()}
            </main>
        </div>
    );
}

export default App;