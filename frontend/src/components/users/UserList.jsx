import React, { useState, useEffect } from 'react';
import { Plus, Search, Users } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import userService from '../../services/userService';
import UserCard from './UserCard';
import UserForm from './UserForm';
import Button from '../common/Button';
import Card from '../common/Card';
import Modal from '../common/Modal';
import Loader from '../common/Loader';

const UserList = () => {
  const { user: currentUser } = useAuth();
  const [users, setUsers] = useState([]);
  const [managers, setManagers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [showRoleModal, setShowRoleModal] = useState(false);
  const [selectedUser, setSelectedUser] = useState(null);
  const [formLoading, setFormLoading] = useState(false);
  const [filters, setFilters] = useState({
    role: '',
    search: ''
  });

  useEffect(() => {
    fetchUsers();
  }, [filters]);

  const fetchUsers = async () => {
    try {
      setLoading(true);
      setError('');
      const response = await userService.getUsers(filters);
      setUsers(response.data.data);

      const managersResponse = await userService.getUsers({ role: 'manager' });
      const adminsResponse = await userService.getUsers({ role: 'admin' });
      setManagers([...managersResponse.data.data, ...adminsResponse.data.data]);
    } catch (err) {
      setError(err.response?.data?.error?.message || 'Failed to fetch users');
    } finally {
      setLoading(false);
    }
  };

  const handleCreateUser = async (userData) => {
    try {
      setFormLoading(true);
      await userService.createUser(userData);
      setShowModal(false);
      setSelectedUser(null);
      fetchUsers();
    } catch (err) {
      setError(err.response?.data?.error?.message || 'Failed to create user');
    } finally {
      setFormLoading(false);
    }
  };

  const handleUpdateUser = async (userData) => {
    try {
      setFormLoading(true);
      await userService.updateUser(selectedUser._id, userData);
      setShowModal(false);
      setSelectedUser(null);
      fetchUsers();
    } catch (err) {
      setError(err.response?.data?.error?.message || 'Failed to update user');
    } finally {
      setFormLoading(false);
    }
  };

  const handleDeleteUser = async (user) => {
    if (!window.confirm(`Are you sure you want to delete ${user.firstName} ${user.lastName}? This action cannot be undone.`)) {
      return;
    }

    try {
      await userService.deleteUser(user._id);
      fetchUsers();
    } catch (err) {
      setError(err.response?.data?.error?.message || 'Failed to delete user');
    }
  };

  const handleChangeRole = async (newRole) => {
    try {
      setFormLoading(true);
      await userService.updateUserRole(selectedUser._id, newRole);
      setShowRoleModal(false);
      setSelectedUser(null);
      fetchUsers();
    } catch (err) {
      setError(err.response?.data?.error?.message || 'Failed to change role');
    } finally {
      setFormLoading(false);
    }
  };

  const handleFilterChange = (e) => {
    const { name, value } = e.target;
    setFilters((prev) => ({
      ...prev,
      [name]: value
    }));
  };

  const openEditModal = (user) => {
    setSelectedUser(user);
    setShowModal(true);
  };

  const openRoleModal = (user) => {
    setSelectedUser(user);
    setShowRoleModal(true);
  };

  const closeModal = () => {
    setShowModal(false);
    setShowRoleModal(false);
    setSelectedUser(null);
  };

  if (loading && users.length === 0) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <Loader size="lg" message="Loading team members..." />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-text-primary tracking-tight">Team Members</h1>
          <p className="text-sm text-text-secondary mt-1">Manage your organization&apos;s users and roles</p>
        </div>
        {currentUser.role === 'admin' && (
          <Button onClick={() => setShowModal(true)}>
            <Plus size={16} />
            Add User
          </Button>
        )}
      </div>

      {/* Error */}
      {error && (
        <div className="p-3.5 bg-error/10 border border-error/20 rounded-lg text-sm text-error">
          {error}
        </div>
      )}

      {/* Filters */}
      <div className="panel rounded-xl p-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
          <div>
            <label className="block text-xs font-medium text-text-secondary mb-1.5">
              Search
            </label>
            <div className="relative">
              <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-text-secondary pointer-events-none" />
              <input
                type="text"
                name="search"
                value={filters.search}
                onChange={handleFilterChange}
                placeholder="Search by name or email..."
                className="w-full pl-9 pr-3.5 py-2 bg-secondary border border-line rounded-lg text-sm text-text-primary placeholder:text-text-secondary/60 focus:outline-none focus:border-accent focus:ring-2 focus:ring-accent/20"
              />
            </div>
          </div>
          <div>
            <label className="block text-xs font-medium text-text-secondary mb-1.5">
              Role
            </label>
            <select
              name="role"
              value={filters.role}
              onChange={handleFilterChange}
              className="w-full px-3.5 py-2 bg-secondary border border-line rounded-lg text-sm text-text-primary focus:outline-none focus:border-accent focus:ring-2 focus:ring-accent/20"
            >
              <option value="">All Roles</option>
              <option value="employee">Employee</option>
              <option value="manager">Manager</option>
              <option value="admin">Admin</option>
            </select>
          </div>
        </div>
      </div>

      {/* Grid */}
      {users.length === 0 ? (
        <Card className="text-center py-12">
          <Users className="w-9 h-9 mx-auto mb-2.5 text-text-secondary/50" />
          <p className="text-sm font-medium text-text-primary">No users found</p>
          <p className="text-xs text-text-secondary mt-1">Try adjusting your search or role filter.</p>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {users.map((user) => (
            <UserCard
              key={user._id}
              user={user}
              onEdit={openEditModal}
              onDelete={handleDeleteUser}
              onChangeRole={openRoleModal}
            />
          ))}
        </div>
      )}

      {/* Create / Edit Modal */}
      {showModal && (
        <Modal
          isOpen={showModal}
          onClose={closeModal}
          title={selectedUser ? 'Edit User' : 'Add Team Member'}
        >
          <UserForm
            user={selectedUser}
            managers={managers}
            onSubmit={selectedUser ? handleUpdateUser : handleCreateUser}
            onCancel={closeModal}
            loading={formLoading}
          />
        </Modal>
      )}

      {/* Change Role Modal */}
      {showRoleModal && selectedUser && (
        <Modal isOpen={showRoleModal} onClose={closeModal} title="Change User Role" size="sm">
          <div className="space-y-4">
            <p className="text-sm text-text-secondary">
              Select a new role for{' '}
              <span className="text-text-primary font-semibold">
                {selectedUser.firstName} {selectedUser.lastName}
              </span>
              .
            </p>
            <div className="space-y-2">
              {['employee', 'manager', 'admin'].map((role) => {
                const isCurrent = role === selectedUser.role;
                return (
                  <button
                    key={role}
                    onClick={() => handleChangeRole(role)}
                    disabled={formLoading || isCurrent}
                    className={`w-full px-4 py-2.5 rounded-lg border text-sm font-medium flex items-center justify-between transition-colors ${
                      isCurrent
                        ? 'border-accent/40 bg-accent/10 text-accent cursor-default'
                        : 'border-line bg-secondary text-text-primary hover:bg-surface-muted'
                    }`}
                  >
                    <span className="capitalize">{role}</span>
                    {isCurrent && <span className="text-xs font-medium">Current</span>}
                  </button>
                );
              })}
            </div>
            <div className="pt-2 border-t border-line flex justify-end">
              <Button variant="secondary" size="sm" onClick={closeModal} disabled={formLoading}>
                Cancel
              </Button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
};

export default UserList;
