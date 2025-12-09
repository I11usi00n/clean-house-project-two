import React, { useState, useEffect, useCallback } from 'react';

const Reports = () => {
    const [reports, setReports] = useState([]);
    const [timeRange, setTimeRange] = useState('week');
    const [detailedReport, setDetailedReport] = useState(null);

    const generateReports = useCallback(() => {
        // Временные данные для демонстрации с русскими названиями
        const mockReports = [
            {
                id: 1,
                title: 'Отчет по доходам',
                type: 'financial',
                period: getPeriodText(timeRange),
                data: {
                    totalRevenue: 10500,
                    activeSubscriptions: 25,
                    newClients: 10,
                    revenueChange: '+15%',
                    detailedData: {
                        dailyRevenue: [1200, 1600, 1850, 1900, 2050, 2100, 2100],
                        subscriptionTypes: {
                            'Базовая': 5,
                            'Премиум': 10
                        },
                        revenueByDay: [
                            { day: 'Пн', revenue: 1200 },
                            { day: 'Вт', revenue: 1600 },
                            { day: 'Ср', revenue: 1850 },
                            { day: 'Чт', revenue: 1900 },
                            { day: 'Пт', revenue: 2050 },
                            { day: 'Сб', revenue: 2100 },
                            { day: 'Вс', revenue: 2100 }
                        ]
                    }
                }
            },
            {
                id: 2,
                title: 'Статистика заказов',
                type: 'orders',
                period: getPeriodText(timeRange),
                data: {
                    totalOrders: 89,
                    completedOrders: 68,
                    pendingOrders: 2,
                    cancelledOrders: 19,
                    completionRate: '87.6%',
                    detailedData: {
                        ordersByDay: [12, 15, 14, 13, 16, 11, 8],
                        averageOrderValue: 45.50,
                        ordersByStatus: [
                            { status: 'Выполнено', count: 78 },
                            { status: 'В процессе', count: 2 },
                            { status: 'Ожидает', count: 0 },
                            { status: 'Отменено', count: 19 }
                        ]
                    }
                }
            },
            {
                id: 3,
                title: 'Активность курьеров',
                type: 'couriers',
                period: getPeriodText(timeRange),
                data: {
                    activeCouriers: 8,
                    totalDeliveries: 156,
                    avgDeliveriesPerCourier: 19.5,
                    bestPerformer: 'Иван Петров (25 доставок)',
                    detailedData: {
                        courierPerformance: [
                            { name: 'Иван Петров', deliveries: 25, rating: 4.8 },
                            { name: 'Мария Сидорова', deliveries: 22, rating: 4.6 },
                            { name: 'Сергей Иванов', deliveries: 18, rating: 4.7 }
                        ]
                    }
                }
            }
        ];
        setReports(mockReports);
    }, [timeRange]); // Добавляем timeRange в зависимости

    useEffect(() => {
        generateReports();
    }, [generateReports]);

    const getPeriodText = (period) => {
        switch (period) {
            case 'day': return 'За день';
            case 'week': return 'За неделю';
            case 'month': return 'За месяц';
            case 'quarter': return 'За квартал';
            default: return 'За период';
        }
    };

    const exportReport = (report) => {
        const csvContent = convertToCSV(report);
        const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.setAttribute('href', url);
        link.setAttribute('download', `report-${report.type}-${new Date().toISOString().split('T')[0]}.csv`);
        link.style.visibility = 'hidden';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    };

    const convertToCSV = (report) => {
        const headers = ['Показатель', 'Значение'];
        const rows = [];

        Object.entries(report.data).forEach(([key, value]) => {
            if (typeof value !== 'object' || value === null) {
                rows.push([key, value]);
            }
        });

        return [headers, ...rows]
            .map(row => row.map(cell => `"${cell}"`).join(','))
            .join('\n');
    };

    const handleDetailedView = (report) => {
        setDetailedReport(report);
    };

    const handleCloseDetailedView = () => {
        setDetailedReport(null);
    };

    // Функция для отрисовки графиков
    const renderChart = (report) => {
        if (!report.data.detailedData) return null;

        switch (report.type) {
            case 'financial':
                return renderRevenueChart(report.data.detailedData);
            case 'orders':
                return renderOrdersChart(report.data.detailedData);
            case 'couriers':
                return renderCouriersChart(report.data.detailedData);
            default:
                return null;
        }
    };

    const renderRevenueChart = (data) => {
        const maxRevenue = Math.max(...data.dailyRevenue);
        return (
            <div style={{ marginTop: '1rem' }}>
                <h4>📈 Доход по дням</h4>
                <div style={{ display: 'flex', alignItems: 'end', gap: '10px', height: '200px', padding: '1rem', border: '1px solid #e1e8ed', borderRadius: '8px' }}>
                    {data.revenueByDay.map((item, index) => (
                        <div key={index} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', flex: 1 }}>
                            <div
                                style={{
                                    height: `${(item.revenue / maxRevenue) * 150}px`,
                                    background: 'linear-gradient(135deg, #3498db 0%, #2980b9 100%)',
                                    width: '30px',
                                    borderRadius: '4px 4px 0 0',
                                    minHeight: '10px'
                                }}
                            />
                            <div style={{ marginTop: '5px', fontSize: '12px', fontWeight: 'bold' }}>{item.revenue}BYN</div>
                            <div style={{ fontSize: '11px', color: '#7f8c8d' }}>{item.day}</div>
                        </div>
                    ))}
                </div>
            </div>
        );
    };

    const renderOrdersChart = (data) => {
        return (
            <div style={{ marginTop: '1rem' }}>
                <h4>📊 Статусы заказов</h4>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', padding: '1rem' }}>
                    {data.ordersByStatus.map((item, index) => (
                        <div key={index} style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                            <div style={{ width: '100px', fontSize: '14px', fontWeight: '500' }}>{item.status}:</div>
                            <div style={{ flex: 1, background: '#ecf0f1', borderRadius: '10px', overflow: 'hidden' }}>
                                <div
                                    style={{
                                        width: `${(item.count / data.ordersByStatus.reduce((sum, i) => sum + i.count, 0)) * 100}%`,
                                        background: getStatusColor(item.status),
                                        height: '20px',
                                        borderRadius: '10px',
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                        color: 'white',
                                        fontSize: '12px',
                                        fontWeight: 'bold'
                                    }}
                                >
                                    {item.count}
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        );
    };

    const renderCouriersChart = (data) => {
        const maxDeliveries = Math.max(...data.courierPerformance.map(c => c.deliveries));
        return (
            <div style={{ marginTop: '1rem' }}>
                <h4>🚚 Производительность курьеров</h4>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '15px', padding: '1rem' }}>
                    {data.courierPerformance.map((courier, index) => (
                        <div key={index} style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
                            <div style={{ width: '120px', fontSize: '14px', fontWeight: '500' }}>
                                {courier.name}
                            </div>
                            <div style={{ flex: 1, background: '#ecf0f1', borderRadius: '10px', overflow: 'hidden' }}>
                                <div
                                    style={{
                                        width: `${(courier.deliveries / maxDeliveries) * 100}%`,
                                        background: 'linear-gradient(135deg, #27ae60 0%, #219a52 100%)',
                                        height: '25px',
                                        borderRadius: '10px',
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'space-between',
                                        padding: '0 15px',
                                        color: 'white',
                                        fontSize: '12px',
                                        fontWeight: 'bold'
                                    }}
                                >
                                    <span>{courier.deliveries} доставок</span>
                                    <span>{courier.rating} ⭐</span>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        );
    };

    const getStatusColor = (status) => {
        switch (status) {
            case 'Выполнено': return '#27ae60';
            case 'В процессе': return '#3498db';
            case 'Ожидает': return '#f39c12';
            case 'Отменено': return '#e74c3c';
            default: return '#95a5a6';
        }
    };

    if (detailedReport) {
        return (
            <div className="detailed-view">
                <div className="panel-header">
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <h2>Детальный отчет: {detailedReport.title}</h2>
                        <button className="btn btn-outline-blue" onClick={handleCloseDetailedView}>
                            ✕ Закрыть
                        </button>
                    </div>
                </div>

                <div className="panel-content">
                    <div className="panel-grid">
                        <div className="panel-card">
                            <h3>📈 Основные показатели</h3>
                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                                {Object.entries(detailedReport.data).map(([key, value]) => {
                                    if (typeof value !== 'object' || value === null) {
                                        return (
                                            <div key={key}>
                                                <strong>{getRussianLabel(key)}:</strong> {formatValue(key, value)}
                                            </div>
                                        );
                                    }
                                    return null;
                                })}
                            </div>
                        </div>

                        {detailedReport.data.detailedData && (
                            <div className="panel-card">
                                <h3>📊 Детальная статистика</h3>
                                {renderChart(detailedReport)}
                            </div>
                        )}
                    </div>

                    <div style={{ marginTop: '2rem', display: 'flex', gap: '1rem', justifyContent: 'center' }}>
                        <button
                            className="btn btn-outline-blue"
                            onClick={() => exportReport(detailedReport)}
                        >
                            📥 Экспорт в CSV
                        </button>
                        <button
                            className="btn btn-primary"
                            onClick={() => window.print()}
                        >
                            🖨️ Печать отчета
                        </button>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                <h3>Общие отчеты</h3>
                <select
                    value={timeRange}
                    onChange={(e) => setTimeRange(e.target.value)}
                    style={{ padding: '0.5rem', borderRadius: '4px', border: '1px solid #ddd' }}
                >
                    <option value="day">За день</option>
                    <option value="week">За неделю</option>
                    <option value="month">За месяц</option>
                    <option value="quarter">За квартал</option>
                </select>
            </div>

            <div className="panel-grid">
                {reports.map(report => (
                    <div key={report.id} className="panel-card">
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', marginBottom: '1rem' }}>
                            <h4>{report.title}</h4>
                            <span style={{
                                padding: '0.25rem 0.5rem',
                                borderRadius: '12px',
                                fontSize: '0.8rem',
                                background: '#3498db',
                                color: 'white'
                            }}>
                                {report.period}
                            </span>
                        </div>

                        <div style={{ marginBottom: '1rem' }}>
                            {report.type === 'financial' && (
                                <div>
                                    <p><strong>Общий доход:</strong> BYN{report.data.totalRevenue.toLocaleString()}</p>
                                    <p><strong>Активные подписки:</strong> {report.data.activeSubscriptions}</p>
                                    <p><strong>Новые клиенты:</strong> {report.data.newClients}</p>
                                    <p><strong>Изменение дохода:</strong>
                                        <span style={{ color: report.data.revenueChange.startsWith('+') ? '#27ae60' : '#e74c3c' }}>
                                            {report.data.revenueChange}
                                        </span>
                                    </p>
                                </div>
                            )}

                            {report.type === 'orders' && (
                                <div>
                                    <p><strong>Всего заказов:</strong> {report.data.totalOrders}</p>
                                    <p><strong>Выполнено:</strong> {report.data.completedOrders}</p>
                                    <p><strong>В ожидании:</strong> {report.data.pendingOrders}</p>
                                    <p><strong>Отменено:</strong> {report.data.cancelledOrders}</p>
                                    <p><strong>Процент выполнения:</strong> {report.data.completionRate}</p>
                                </div>
                            )}

                            {report.type === 'couriers' && (
                                <div>
                                    <p><strong>Активных курьеров:</strong> {report.data.activeCouriers}</p>
                                    <p><strong>Всего доставок:</strong> {report.data.totalDeliveries}</p>
                                    <p><strong>Среднее на курьера:</strong> {report.data.avgDeliveriesPerCourier}</p>
                                    <p><strong>Лучший исполнитель:</strong> {report.data.bestPerformer}</p>
                                </div>
                            )}
                        </div>

                        <div className="action-buttons">
                            <button
                                className="btn btn-outline-blue"
                                onClick={() => exportReport(report)}
                            >
                                📥 Экспорт отчета
                            </button>
                            <button
                                className="btn btn-primary"
                                onClick={() => handleDetailedView(report)}
                            >
                                📈 Детальный просмотр
                            </button>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};

// Вспомогательные функции для русского языка
const getRussianLabel = (key) => {
    const labels = {
        'totalRevenue': 'Общий доход',
        'activeSubscriptions': 'Активные подписки',
        'newClients': 'Новые клиенты',
        'revenueChange': 'Изменение дохода',
        'totalOrders': 'Всего заказов',
        'completedOrders': 'Выполнено',
        'pendingOrders': 'В ожидании',
        'cancelledOrders': 'Отменено',
        'completionRate': 'Процент выполнения',
        'activeCouriers': 'Активных курьеров',
        'totalDeliveries': 'Всего доставок',
        'avgDeliveriesPerCourier': 'Среднее на курьера',
        'bestPerformer': 'Лучший исполнитель'
    };
    return labels[key] || key;
};

const formatValue = (key, value) => {
    if (key === 'totalRevenue') {
        return `BYN${value.toLocaleString()}`;
    }
    if (key === 'revenueChange') {
        return <span style={{ color: value.startsWith('+') ? '#27ae60' : '#e74c3c' }}>{value}</span>;
    }
    return value;
};

export default Reports;