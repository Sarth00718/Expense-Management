import React from 'react';
import { Menu, LogOut } from 'lucide-react';
import Theme from './Theme';
import { useAuth } from '../../context/AuthContext';
import NotificationBell from '../common/NotificationBell';

const Header = ({ onMenuClick }) => {
  const { user, company, logout } = useAuth();

  const handleLogout = async () => {
    try {
      await logout();
    } catch (error) {
      console.error('Logout failed:', error);
    }
  };

  const getRoleBadgeColor = (role) => {
    switch (role) {
      case 'admin':
        return 'bg-accent/10 text-accent';
      case 'manager':
        return 'bg-sky-500/10 text-sky-600 dark:text-sky-400';
      case 'employee':
        return 'bg-success/10 text-success';
      default:
        return 'bg-surface-muted text-text-secondary';
    }
  };

  const initials = `${user?.firstName?.[0] || ''}${user?.lastName?.[0] || ''}`.toUpperCase() || 'U';

  return (
    <header className="bg-secondary/95 backdrop-blur-sm border-b border-line sticky top-0 z-20 shrink-0">
      <div className="flex items-center justify-between px-4 sm:px-6 lg:px-8 h-16 gap-3">
        {/* Left: menu toggle + workspace name */}
        <div className="flex items-center gap-3 min-w-0">
          <button
            onClick={onMenuClick}
            aria-label="Toggle navigation"
            className="p-2 -ml-2 rounded-lg text-text-secondary hover:text-text-primary hover:bg-surface-muted"
          >
            <Menu size={20} />
          </button>
          <div className="min-w-0">
            <h2 className="text-sm sm:text-base font-semibold text-text-primary truncate leading-tight">
              {company?.name || 'Workspace'}
            </h2>
          </div>
        </div>

        {/* Right: theme, notifications, user */}
        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          <Theme />
          <NotificationBell />

          <div className="h-6 w-px bg-line mx-1 hidden sm:block" />

          <div className="flex items-center gap-2.5 pl-1">
            <div className="w-8 h-8 rounded-full bg-accent text-white text-xs font-semibold flex items-center justify-center shrink-0 select-none">
              {initials}
            </div>
            <div className="hidden md:flex flex-col leading-tight min-w-0">
              <span className="text-sm font-medium text-text-primary truncate max-w-[140px]">
                {user?.firstName} {user?.lastName}
              </span>
              <span className={`text-[11px] font-medium px-1.5 py-0.5 rounded w-fit capitalize mt-0.5 ${getRoleBadgeColor(user?.role)}`}>
                {user?.role || 'user'}
              </span>
            </div>
            <button
              onClick={handleLogout}
              className="p-2 rounded-lg text-text-secondary hover:text-error hover:bg-error/10 ml-1"
              title="Log out"
              aria-label="Log out"
            >
              <LogOut size={17} />
            </button>
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;
