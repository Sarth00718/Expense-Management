import { useEffect, useState } from 'react';
import { Check, X, Bell, Info } from 'lucide-react';
import { useNotifications } from '../../hooks/useNotifications';

const NotificationToast = () => {
  const { notifications } = useNotifications();
  const [visibleToasts, setVisibleToasts] = useState([]);

  useEffect(() => {
    if (notifications.length > 0) {
      const latestNotification = notifications[0];

      if (!visibleToasts.some((t) => t.id === latestNotification.id)) {
        setVisibleToasts((prev) => [...prev, latestNotification]);

        setTimeout(() => {
          setVisibleToasts((prev) => prev.filter((t) => t.id !== latestNotification.id));
        }, 5000);
      }
    }
  }, [notifications]);

  const dismissToast = (id) => {
    setVisibleToasts((prev) => prev.filter((t) => t.id !== id));
  };

  const getToastAccent = (type) => {
    switch (type) {
      case 'expense_approved':
        return { border: 'border-l-success', iconBg: 'bg-success/10 text-success', Icon: Check };
      case 'expense_rejected':
        return { border: 'border-l-error', iconBg: 'bg-error/10 text-error', Icon: X };
      case 'approval_required':
      case 'expense_submitted':
        return { border: 'border-l-warning', iconBg: 'bg-warning/10 text-warning', Icon: Bell };
      default:
        return { border: 'border-l-accent', iconBg: 'bg-accent/10 text-accent', Icon: Info };
    }
  };

  return (
    <div className="fixed bottom-4 right-4 z-50 space-y-2 w-full max-w-sm px-4 sm:px-0">
      {visibleToasts.map((toast) => {
        const { border, iconBg, Icon } = getToastAccent(toast.type);
        return (
          <div
            key={toast.id}
            className={`bg-secondary border border-line border-l-4 ${border} rounded-xl shadow-modal p-3.5 animate-slide-in-right`}
          >
            <div className="flex items-start gap-3">
              <div className={`shrink-0 w-8 h-8 rounded-full flex items-center justify-center ${iconBg}`}>
                <Icon size={15} />
              </div>
              <p className="flex-1 text-sm text-text-primary leading-snug pt-0.5">
                {toast.message}
              </p>
              <button
                onClick={() => dismissToast(toast.id)}
                aria-label="Dismiss notification"
                className="shrink-0 p-1 rounded-md text-text-secondary hover:text-text-primary hover:bg-surface-muted"
              >
                <X size={14} />
              </button>
            </div>
          </div>
        );
      })}
    </div>
  );
};

export default NotificationToast;
