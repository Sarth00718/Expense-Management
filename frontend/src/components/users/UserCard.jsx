import React from 'react';
import { useAuth } from '../../context/AuthContext';
import Badge from '../common/Badge';
import Button from '../common/Button';

const UserCard = ({ user, onEdit, onDelete, onChangeRole }) => {
  const { user: currentUser } = useAuth();

  const roleVariants = {
    admin: 'primary',
    manager: 'secondary',
    employee: 'default'
  };

  const canEdit =
    currentUser.role === 'admin' ||
    (currentUser.role === 'manager' &&
      user.managerId?.toString() === currentUser._id?.toString());

  const canDelete = currentUser.role === 'admin' && user._id !== currentUser._id;
  const canChangeRole = currentUser.role === 'admin' && user._id !== currentUser._id;

  const initials = `${user.firstName?.[0] || ''}${user.lastName?.[0] || ''}`.toUpperCase() || 'U';

  return (
    <div className="panel rounded-xl p-5 flex flex-col justify-between hover:border-accent/40 hover:shadow-card-hover transition-all">
      <div>
        <div className="flex items-start justify-between gap-3 mb-4">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-full bg-accent/10 text-accent font-semibold text-sm flex items-center justify-center shrink-0">
              {initials}
            </div>
            <div className="min-w-0">
              <h3 className="text-sm font-semibold text-text-primary truncate">
                {user.firstName} {user.lastName}
              </h3>
              <p className="text-xs text-text-secondary truncate">{user.email}</p>
            </div>
          </div>
          <Badge variant={roleVariants[user.role] || 'default'} size="sm" className="capitalize shrink-0">
            {user.role}
          </Badge>
        </div>

        {user.managerId && (
          <div className="mb-3 px-3 py-2 bg-surface-muted/70 rounded-lg border border-line">
            <p className="text-[11px] text-text-secondary">Reports to</p>
            <p className="text-xs font-medium text-text-primary mt-0.5">
              {user.managerId.firstName} {user.managerId.lastName}
            </p>
          </div>
        )}

        <div className="flex items-center justify-between text-xs text-text-secondary mb-4">
          <span>Joined {new Date(user.createdAt).toLocaleDateString()}</span>
          <span className="inline-flex items-center gap-1.5 font-medium">
            <span className={`w-1.5 h-1.5 rounded-full ${user.isActive ? 'bg-success' : 'bg-error'}`} />
            <span className={user.isActive ? 'text-success' : 'text-error'}>
              {user.isActive ? 'Active' : 'Inactive'}
            </span>
          </span>
        </div>
      </div>

      {(canEdit || canDelete || canChangeRole) && (
        <div className="flex items-center gap-2 pt-3 border-t border-line">
          {canEdit && (
            <Button variant="secondary" size="sm" onClick={() => onEdit(user)} className="flex-1">
              Edit
            </Button>
          )}
          {canChangeRole && (
            <Button variant="outline" size="sm" onClick={() => onChangeRole(user)} className="flex-1">
              Role
            </Button>
          )}
          {canDelete && (
            <Button
              variant="ghost"
              size="sm"
              onClick={() => onDelete(user)}
              className="text-error hover:text-error hover:bg-error/10"
            >
              Delete
            </Button>
          )}
        </div>
      )}
    </div>
  );
};

export default UserCard;
