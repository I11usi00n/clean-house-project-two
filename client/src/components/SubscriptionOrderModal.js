import React, { useState, useEffect, useRef } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
    iconRetinaUrl: require('leaflet/dist/images/marker-icon-2x.png'),
    iconUrl: require('leaflet/dist/images/marker-icon.png'),
    shadowUrl: require('leaflet/dist/images/marker-shadow.png'),
});

const SubscriptionOrderModal = ({ user, onOrderCreated, onClose }) => {
    const [selectedMarker, setSelectedMarker] = useState(null);
    const mapRef = useRef(null);
    const mapInstanceRef = useRef(null);
    const markersRef = useRef([]);

    const rigaAreaMarkers = [
        {
            id: 1,
            lat: 53.9175,
            lng: 27.5832,
            address: "ул. Сурганова, 57б",
            description: "Жилой комплекс рядом с ТЦ Рига",
            building: "Многоэтажный жилой дом"
        },
        {
            id: 2,
            lat: 53.9168,
            lng: 27.5851,
            address: "ул. Сурганова, 45",
            description: "5-этажный кирпичный дом",
            building: "Сталинка с ремонтом"
        },
        {
            id: 3,
            lat: 53.9182,
            lng: 27.5873,
            address: "ул. Академическая, 12",
            description: "Спальный район у парка",
            building: "Панельный 9-этажный дом"
        },
        {
            id: 4,
            lat: 53.9156,
            lng: 27.5814,
            address: "ул. Веры Хоружей, 25",
            description: "Около детского сада и школы",
            building: "Кирпичный 5-этажный дом"
        },
        {
            id: 5,
            lat: 53.9191,
            lng: 27.5897,
            address: "пр. Независимости, 181",
            description: "Высотный дом с панорамным видом",
            building: "16-этажная новостройка"
        },
        {
            id: 6,
            lat: 53.9170,
            lng: 27.5805,
            address: "ул. Кульман, 18",
            description: "Рядом с бизнес-центром",
            building: "Монолитный жилой комплекс"
        }
    ];

    const [formData, setFormData] = useState({
        address: { street: '', city: 'Минск', zipCode: '' },
        phone: user.profile.phone || '',
        preferredTime: '',
        notes: ''
    });

    useEffect(() => {
        if (mapRef.current && !mapInstanceRef.current) {
            initializeMap();
        }

        return () => {
            cleanupMap();
        };
    }, []);

    useEffect(() => {
        if (mapInstanceRef.current) {
            updateMarkers();
        }
    }, [selectedMarker]);

    const initializeMap = () => {
        if (mapInstanceRef.current) {
            cleanupMap();
        }

        const map = L.map(mapRef.current).setView([53.917, 27.585], 15);

        L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
            attribution: '© OpenStreetMap contributors'
        }).addTo(map);

        mapInstanceRef.current = map;
        updateMarkers();
    };

    const cleanupMap = () => {
        if (mapInstanceRef.current) {
            markersRef.current.forEach(marker => {
                mapInstanceRef.current.removeLayer(marker);
            });
            markersRef.current = [];

            mapInstanceRef.current.remove();
            mapInstanceRef.current = null;
        }
    };

    const updateMarkers = () => {
        if (!mapInstanceRef.current) return;

        markersRef.current.forEach(marker => {
            mapInstanceRef.current.removeLayer(marker);
        });
        markersRef.current = [];

        rigaAreaMarkers.forEach(marker => {
            const customIcon = L.divIcon({
                className: 'custom-marker',
                html: `<div style="
                    width: 20px; 
                    height: 20px; 
                    background: ${selectedMarker?.id === marker.id ? '#e74c3c' : '#3498db'}; 
                    border: 3px solid white; 
                    border-radius: 50%; 
                    box-shadow: 0 2px 6px rgba(0,0,0,0.3);
                    cursor: pointer;
                "></div>`,
                iconSize: [20, 20],
                iconAnchor: [10, 10]
            });

            const leafletMarker = L.marker([marker.lat, marker.lng], { icon: customIcon })
                .addTo(mapInstanceRef.current)
                .bindTooltip(`
                    <div style="text-align: center;">
                        <strong>${marker.address}</strong><br/>
                        <small>${marker.building}</small>
                    </div>
                `, { permanent: false, direction: 'top' })
                .on('click', () => handleMarkerClick(marker));

            markersRef.current.push(leafletMarker);
        });
    };

    const handleMarkerClick = (marker) => {
        setSelectedMarker(marker);
        setFormData({
            ...formData,
            address: {
                street: marker.address,
                city: 'Минск',
                zipCode: ''
            }
        });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            const token = localStorage.getItem('token');
            const response = await fetch('http://localhost:5000/api/orders', {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    ...formData,
                    type: 'subscription',
                    price: 0 // Заказы по подписке бесплатны
                })
            });

            if (response.ok) {
                onOrderCreated();
                onClose();
                alert('Заказ по подписке успешно создан!');
            } else {
                const errorData = await response.json();
                alert(errorData.message || 'Ошибка создания заказа');
            }
        } catch (error) {
            console.error('Ошибка создания заказа:', error);
            alert('Ошибка соединения с сервером');
        }
    };

    return (
        <div className="modal-overlay">
            <div className="modal-content" style={{ maxWidth: '1000px', width: '95vw' }}>
                <button className="modal-close" onClick={onClose}>✕</button>
                <h3>📦 Создание заказа по подписке</h3>
                <p style={{ textAlign: 'center', fontSize: '1.1rem', marginBottom: '1rem', color: '#27ae60' }}>
                    <strong>✅ Оплачено по подписке</strong>
                </p>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2rem', height: '600px' }}>
                    <div style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
                        <h4>Выберите адрес на карте:</h4>
                        <div style={{
                            flex: 1,
                            background: 'white',
                            borderRadius: '8px',
                            border: '2px solid #3498db',
                            position: 'relative',
                            overflow: 'hidden',
                            minHeight: '400px'
                        }}>
                            <div
                                ref={mapRef}
                                style={{
                                    width: '100%',
                                    height: '100%',
                                    borderRadius: '6px'
                                }}
                            />
                        </div>

                        {selectedMarker && (
                            <div style={{
                                marginTop: '1rem',
                                padding: '1rem',
                                background: '#d4edda',
                                borderRadius: '4px',
                                border: '1px solid #c3e6cb' // ИСПРАВЛЕНА ОШИБКА ЗДЕСЬ
                            }}>
                                <strong>Выбранный адрес:</strong><br />
                                {selectedMarker.address}<br />
                                <small>{selectedMarker.building}</small>
                            </div>
                        )}
                    </div>

                    <form onSubmit={handleSubmit} className="auth-form" style={{ height: '100%', overflow: 'auto' }}>
                        <div className="form-group">
                            <label>Выбранный адрес:</label>
                            <input
                                type="text"
                                value={selectedMarker ? selectedMarker.address : 'Не выбран'}
                                readOnly
                                style={{
                                    background: '#f8f9fa',
                                    fontWeight: selectedMarker ? 'bold' : 'normal',
                                    color: selectedMarker ? '#2c3e50' : '#6c757d'
                                }}
                            />
                        </div>

                        <div className="form-group">
                            <label>Город:</label>
                            <input
                                type="text"
                                value={formData.address.city}
                                onChange={(e) => setFormData({
                                    ...formData,
                                    address: { ...formData.address, city: e.target.value }
                                })}
                                placeholder="Минск"
                                required
                            />
                        </div>

                        <div className="form-group">
                            <label>Индекс:</label>
                            <input
                                type="text"
                                value={formData.address.zipCode}
                                onChange={(e) => setFormData({
                                    ...formData,
                                    address: { ...formData.address, zipCode: e.target.value }
                                })}
                                placeholder="220000"
                            />
                        </div>

                        <div className="form-group">
                            <label>Телефон для связи:</label>
                            <input
                                type="tel"
                                value={formData.phone}
                                onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                                placeholder="+375 (29) 123-45-67"
                                required
                            />
                        </div>

                        <div className="form-group">
                            <label>Предпочтительное время:</label>
                            <input
                                type="text"
                                value={formData.preferredTime}
                                onChange={(e) => setFormData({ ...formData, preferredTime: e.target.value })}
                                placeholder="14:00-16:00"
                                required
                            />
                        </div>

                        <div className="form-group">
                            <label>Примечания для курьера:</label>
                            <textarea
                                value={formData.notes}
                                onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                                placeholder="Этаж, код домофона, тип мусора, особые условия..."
                                rows="3"
                            />
                        </div>

                        <div className="action-buttons">
                            <button
                                type="submit"
                                className="btn btn-primary"
                                disabled={!selectedMarker}
                            >
                                📦 Создать заказ по подписке
                            </button>
                            <button
                                type="button"
                                className="btn btn-outline-blue"
                                onClick={onClose}
                            >
                                ❌ Отмена
                            </button>
                        </div>

                        {!selectedMarker && (
                            <div className="warning-message">
                                ⚠️ Для продолжения выберите адрес на карте
                            </div>
                        )}
                    </form>
                </div>
            </div>
        </div>
    );
};

export default SubscriptionOrderModal;