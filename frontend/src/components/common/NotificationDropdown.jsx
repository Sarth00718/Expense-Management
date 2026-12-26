import { useEffect, useState } from 'react';
import { Check, X, Clock, Info, Inbox } from 'lucide-react';
import { useNotifications } from '../../hooks/useNotifications';
import { getNotifications, markAsRead, markAllAsRead } from '../../services/notificationService';
import { useNavigate } from 'react-router-dom';

const NotificationDropdown = ({ onClose }) => {
  const { notifications: liveNotifications, markAsRead: markLocalAsRead, markAllAsRead: markAllLocalAsRead } = useNotifications();
  const [persistedNotifications, setPersistedNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchNotifications = async () => {
      try {
        const response = await getNotifications({ limit: 20 });
        setPersistedNotifications(response.data.notifications);
      } catch (error) {
        console.error('Error fetching notifications:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchNotifications();
  }, []);

  const allNotifications = [
    ...liveNotifications,
    ...persistedNotifications.filter(
      (pn) => !liveNotifications.some((ln) => ln.expenseId === pn.expenseId?._id)
    )
  ].slice(0, 20);

  const handleNotificationClick = async (notification) => {
    if (!notification.isRead) {
      if (notification.id) {
        markLocalAsRead(notification.id);
      } else if (notification._id) {
        try {
          await markAsRead(notification._id);
          setPersistedNotifications((prev) =>
            prev.map((n) => (n._id === notification._id ? { ...n, isRead: true } : n))
          );
        } catch (error) {
          console.error('Error marking notification as read:', error);
        }
      }
    }

    const expenseId = notification.expenseId?._id || notification.data?.expenseId;
    if (expenseId) {
      navigate(`/expenses/${expenseId}`);
      onClose();
    }
  };

  const handleMarkAllAsRead = async () => {
    try {
      await markAllAsRead();
      markAllLocalAsRead();
      setPersistedNotifications((prev) =>
        prev.map((n) => ({ ...n, isRead: true }))
      );
    } catch (error) {
      console.error('Error marking all as read:', error);
    }
  };

  const getNotificationIcon = (type) => {
    switch (type) {
      case 'expense_approved':
        return (
          <div className="shrink-0 w-9 h-9 rounded-full bg-success/10 text-success flex items-center justify-center">
            <Check size={16} />
          </div>
        );
      case 'expense_rejected':
        return (
          <div className="shrink-0 w-9 h-9 rounded-full bg-error/10 text-error flex items-center justify-center">
            <X size={16} />
          </div>
        );
      case 'approval_required':
      case 'expense_submitted':
        return (
          <div className="shrink-0 w-9 h-9 rounded-full bg-warning/10 text-warning flex items-center justify-center">
            <Clock size={16} />
          </div>
        );
      default:
        return (
          <div className="shrink-0 w-9 h-9 rounded-full bg-accent/10 text-accent flex items-center justify-center">
            <Info size={16} />
          </div>
        );
    }
  };

  const formatTimestamp = (timestamp) => {
    const date = new Date(timestamp);
    const now = new Date();
    const diffMs = now - date;
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffHours < 24) return `${diffHours}h ago`;
    if (diffDays < 7) return `${diffDays}d ago`;
    return date.toLocaleDateString();
  };

  return (
    <div className="absolute right-0 mt-2 w-80 sm:w-96 bg-secondary rounded-xl shadow-modal border border-line overflow-hidden z-50 animate-scale-in">
      {/* Header */}
      <div className="px-4 py-3 border-b border-line flex items-center justify-between">
        <h3 className="text-sm font-semibold text-text-primary">Notifications</h3>
        {allNotifications.some((n) => !n.isRead) && (
          <button
            onClick={handleMarkAllAsRead}
            className="text-xs font-medium text-accent hover:text-accent-secondary"
          >
            Mark all read
          </button>
        )}
      </div>

      {/* List */}
      <div className="max-h-96 overflow-y-auto">
        {loading ? (
          <div className="flex items-center justify-center py-10">
            <div className="h-6 w-6 rounded-full border-2 border-line border-t-accent animate-spin" />
          </div>
        ) : allNotifications.length === 0 ? (
          <div className="px-4 py-10 text-center">
            <Inbox className="w-8 h-8 mx-auto mb-2 text-text-secondary/50" />
            <p className="text-sm text-text-secondary">You&apos;re all caught up</p>
          </div>
        ) : (
          <div className="divide-y divide-line">
            {allNotifications.map((notification, index) => {
              const isRead = notification.isRead;
              const timestamp = notification.timestamp || notification.createdAt;

              return (
                <div
                  key={notification.id || notification._id || index}
                  onClick={() => handleNotificationClick(notification)}
                  className={`px-4 py-3 hover:bg-surface-muted/70 cursor-pointer transition-colors ${
                    !isRead ? 'bg-accent/[0.04]' : ''
                  }`}
                >
                  <div className="flex items-start gap-3">
                    {getNotificationIcon(notification.type)}
                    <div className="flex-1 min-w-0">
                      <p className={`text-sm leading-snug ${!isRead ? 'text-text-primary font-medium' : 'text-text-secondary'}`}>
                        {notification.message}
                      </p>
                      <p className="text-xs text-text-secondary/80 mt-1">
                        {formatTimestamp(timestamp)}
                      </p>
                    </div>
                    {!isRead && (
                      <span className="shrink-0 w-2 h-2 mt-1.5 bg-accent rounded-full" />
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

export default NotificationDropdown;
