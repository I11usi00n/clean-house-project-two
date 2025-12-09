import React, { useState, useEffect } from 'react';

const UserManagement = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');

  useEffect(() => {
    fetchUsers();
  }, [filter]);

  const fetchUsers = async () => {
    try {
      const token = localStorage.getItem('token');
      const url = filter === 'all' 
        ? 'http://localhost:5000/api/users'
        : `http://localhost:5000/api/users?role=${filter}`;
      
      const response = await fetch(url, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      
      if (response.ok) {
        const data = await response.json();
        setUsers(data.users);
      }
    } catch (error) {
      console.error('Ошибка загрузки пользователей:', error);
    } finally {
      setLoading(false);
    }
  };

  const updateUserStatus = async (userId, isActive) => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`http://localhost:5000/api/users/${userId}`, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ isActive })
      });

      if (response.ok) {
        fetchUsers(); // Обновляем список
      }
    } catch (error) {
      console.error('Ошибка обновления пользователя:', error);
    }
  };

  const deleteUser = async (userId) => {
    if (window.confirm('Вы уверены, что хотите удалить этого пользователя?')) {
      try {
        const token = localStorage.getItem('token');
        const response = await fetch(`http://localhost:5000/api/users/${userId}`, {
          method: 'DELETE',
          headers: {
            'Authorization': `Bearer ${token}`
          }
        });

        if (response.ok) {
          fetchUsers(); // Обновляем список
        }
      } catch (error) {
        console.error('Ошибка удаления пользователя:', error);
      }
    }
  };

  if (loading) {
    return <div>Загрузка пользователей...</div>;
  }

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
        <h3>Управление пользователями</h3>
        <select 
          value={filter} 
          onChange={(e) => setFilter(e.target.value)}
          style={{ padding: '0.5rem', borderRadius: '4px', border: '1px solid #ddd' }}
        >
          <option value="all">Все пользователи</option>
          <option value="client">Клиенты</option>
          <option value="courier">Курьеры</option>
          <option value="admin">Администраторы</option>
        </select>
      </div>

      <div className="table-container">
        <table className="table">
          <thead>
            <tr>
              <th>Имя</th>
              <th>Email</th>
              <th>Телефон</th>
              <th>Роль</th>
              <th>Статус</th>
              <th>Дата регистрации</th>
              <th>Действия</th>
            </tr>
          </thead>
          <tbody>
            {users.map(user => (
              <tr key={user._id}>
                <td>{user.profile.firstName} {user.profile.lastName}</td>
                <td>{user.email}</td>
                <td>{user.profile.phone}</td>
                <td>
                  <span style={{
                    padding: '0.25rem 0.5rem',
                    borderRadius: '12px',
                    fontSize: '0.8rem',
                    fontWeight: 'bold',
                    background: 
                      user.role === 'admin' ? '#e74c3c' :
                      user.role === 'courier' ? '#3498db' : '#2ecc71',
                    color: 'white'
                  }}>
                    {user.role}
                  </span>
                </td>
                <td>
                  <span style={{
                    color: user.isActive ? '#27ae60' : '#e74c3c',
                    fontWeight: 'bold'
                  }}>
                    {user.isActive ? 'Активен' : 'Неактивен'}
                  </span>
                </td>
                <td>{new Date(user.createdAt).toLocaleDateString()}</td>
                <td>
                  <div className="action-buttons">
                    <button 
                      className={`btn ${user.isActive ? 'btn-danger' : 'btn-success'}`}
                      onClick={() => updateUserStatus(user._id, !user.isActive)}
                      style={{ fontSize: '0.8rem', padding: '0.25rem 0.5rem' }}
                    >
                      {user.isActive ? 'Деактивировать' : 'Активировать'}
                    </button>
                    {user.role !== 'admin' && (
                      <button 
                        className="btn btn-danger"
                        onClick={() => deleteUser(user._id)}
                        style={{ fontSize: '0.8rem', padding: '0.25rem 0.5rem' }}
                      >
                        Удалить
                      </button>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {users.length === 0 && (
        <div style={{ textAlign: 'center', padding: '2rem', color: '#7f8c8d' }}>
          Пользователи не найдены
        </div>
      )}
    </div>
  );
};

export default UserManagement;