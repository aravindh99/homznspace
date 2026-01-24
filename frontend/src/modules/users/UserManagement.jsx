import { useState, useEffect } from 'react';
import { userAPI } from '../../services/api';
import LoadingSpinner from '../../components/LoadingSpinner/LoadingSpinner';
import UserForm from './UserForm';
import { FaPen, FaTrashAlt, FaCheck, FaBan, FaUserPlus } from 'react-icons/fa';
import './UserManagement.css';

function UserManagement() {
  const [users, setUsers] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [editingUser, setEditingUser] = useState(null);

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    try {
      setIsLoading(true);
      const response = await userAPI.getUsers();
      if (response.success) {
        setUsers(response.data);
      }
    } catch (error) {
      setError(error.message || 'Failed to fetch users');
    } finally {
      setIsLoading(false);
    }
  };

  const handleCreateUser = () => {
    setEditingUser(null);
    setShowForm(true);
  };

  const handleEditUser = (user) => {
    setEditingUser(user);
    setShowForm(true);
  };

  const handleDeleteUser = async (userId) => {
    if (!confirm('Are you sure you want to delete this user?')) {
      return;
    }

    try {
      await userAPI.deleteUser(userId);
      setUsers(users.filter(user => user.id !== userId));
    } catch (error) {
      alert('Failed to delete user: ' + error.message);
    }
  };

  const handleToggleStatus = async (userId) => {
    try {
      await userAPI.toggleUserStatus(userId);
      setUsers(users.map(user =>
        user.id === userId
          ? { ...user, is_active: !user.is_active }
          : user
      ));
    } catch (error) {
      alert('Failed to toggle user status: ' + error.message);
    }
  };

  const handleFormSuccess = () => {
    setShowForm(false);
    setEditingUser(null);
    fetchUsers();
  };

  const handleFormCancel = () => {
    setShowForm(false);
    setEditingUser(null);
  };

  if (isLoading) {
    return (
      <div className="user-management-loading">
        <LoadingSpinner size="large" />
        <p>Loading users...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="user-management-error">
        <div className="error-icon">⚠️</div>
        <h2>Error Loading Users</h2>
        <p>{error}</p>
        <button onClick={fetchUsers} className="retry-button">
          Try Again
        </button>
      </div>
    );
  }

  return (
    <div className="user-management">
      <button
        className="create-user-button"
        onClick={handleCreateUser}
        title="Create User"
      >
        <FaUserPlus />
      </button>

      {
        showForm && (
          <UserForm
            user={editingUser}
            onSuccess={handleFormSuccess}
            onCancel={handleFormCancel}
          />
        )
      }

      <div className="users-grid slide-in-right">
        {users.map((user) => (
          <div key={user.id} className="user-card">
            <div className="user-avatar">
              <img src="/dp.jpg" alt={user.name} />
            </div>

            <div className="user-info">
              <h3>{user.name}</h3>
              <p className="user-role">
                {user.role === 'super_admin' ? 'Admin' : 'Salesperson'}
              </p>
              <p className={`user-status ${user.is_active ? 'active' : 'inactive'}`}>
                {user.is_active ? '🟢 Active' : '🔴 Inactive'}
              </p>
            </div>

            <div className="user-actions">
              <button
                className="edit-button"
                onClick={() => handleEditUser(user)}
                title="Edit User"
              >
                <FaPen />
              </button>

              <button
                className={`status-button ${user.is_active ? 'deactivate' : 'activate'}`}
                onClick={() => handleToggleStatus(user.id)}
                title={user.is_active ? 'Deactivate' : 'Activate'}
              >
                {user.is_active ? <FaBan /> : <FaCheck />}
              </button>

              <button
                className="delete-button"
                onClick={() => handleDeleteUser(user.id)}
                title="Delete User"
              >
                <FaTrashAlt />
              </button>
            </div>
          </div>
        ))}
      </div>

      {
        users.length === 0 && (
          <div className="no-users">
            <div className="no-users-icon">👥</div>
            <h3>No Users Found</h3>
            <p>Create your first employee account to get started.</p>
          </div>
        )
      }
    </div >
  );
}

export default UserManagement;