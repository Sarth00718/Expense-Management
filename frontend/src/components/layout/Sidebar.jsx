import React from 'react';
import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard,
  Receipt,
  CheckSquare,
  Users,
  BarChart3,
  X
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

const Sidebar = ({ isOpen, onClose }) => {
  const { user, company } = useAuth();

  const getNavigationItems = () => {
    const baseItems = [
      { path: '/dashboard', label: 'Dashboard', icon: LayoutDashboard, roles: ['employee', 'manager', 'admin'] },
      { path: '/expenses', label: 'Expenses', icon: Receipt, roles: ['employee', 'manager', 'admin'] },
    ];

    const managerItems = [
      { path: '/approvals', label: 'Approvals', icon: CheckSquare, roles: ['manager', 'admin'] },
    ];

    const adminItems = [
      { path: '/users', label: 'Users', icon: Users, roles: ['admin'] },
      { path: '/analytics', label: 'Analytics', icon: BarChart3, roles: ['manager', 'admin'] },
    ];

    return [...baseItems, ...managerItems, ...adminItems].filter((item) =>
      item.roles.includes(user?.role)
    );
  };

  const navigationItems = getNavigationItems();

  return (
    <>
      {/* Mobile overlay */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-slate-950/50 backdrop-blur-[1px] z-40 lg:hidden"
          onClick={onClose}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`
          fixed top-0 left-0 h-full w-64 shrink-0 bg-secondary
          border-r border-line z-50 flex flex-col
          transform transition-transform duration-200 ease-out
          ${isOpen ? 'translate-x-0' : '-translate-x-full'}
          lg:translate-x-0 lg:static
        `}
      >
        {/* Brand */}
        <div className="flex items-center justify-between px-5 h-16 border-b border-line shrink-0">
          <div className="flex items-center gap-2.5 min-w-0">
            <span className="brand shrink-0">$</span>
            <span className="text-lg font-bold tracking-tight text-text-primary truncate">
              Exe$Man
            </span>
          </div>
          <button
            onClick={onClose}
            aria-label="Close navigation"
            className="lg:hidden p-1.5 rounded-lg text-text-secondary hover:text-text-primary hover:bg-surface-muted"
          >
            <X size={18} />
          </button>
        </div>

        {/* Navigation */}
        <nav className="flex-1 overflow-y-auto p-3 space-y-0.5">
          <p className="px-3 pt-2 pb-1.5 text-[11px] font-semibold uppercase tracking-wider text-text-secondary/80">
            Workspace
          </p>
          {navigationItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.path}
                to={item.path}
                onClick={() => onClose()}
                className={({ isActive }) =>
                  `group relative flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors
                  ${isActive
                    ? 'bg-accent/10 text-accent'
                    : 'text-text-secondary hover:bg-surface-muted hover:text-text-primary'
                  }`
                }
              >
                {({ isActive }) => (
                  <>
                    {isActive && (
                      <span className="absolute left-0 top-1.5 bottom-1.5 w-1 rounded-r-full bg-accent" />
                    )}
                    <Icon size={18} strokeWidth={isActive ? 2.2 : 1.9} />
                    <span>{item.label}</span>
                  </>
                )}
              </NavLink>
            );
          })}
        </nav>

        {/* Organization footer */}
        <div className="p-3 border-t border-line shrink-0">
          <div className="px-3 py-2.5 rounded-lg bg-surface-muted/70">
            <p className="text-xs font-semibold text-text-primary truncate">
              {company?.name || 'Organization'}
            </p>
            <p className="text-[11px] text-text-secondary mt-0.5 capitalize">
              {user?.role || 'member'} · {company?.baseCurrency || 'INR'}
            </p>
          </div>
        </div>
      </aside>
    </>
  );
};

export default Sidebar;
