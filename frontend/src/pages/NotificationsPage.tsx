import { useEffect, useState } from "react";
import { notificationService } from "../services/dashboardService";
import type { Notification } from "../services/dashboardService";
import { Layout } from "../components/Layout";
import "../styles/Notifications.css";

export const NotificationsPage = () => {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    loadNotifications();
  }, []);

  const loadNotifications = async () => {
    try {
      const data = await notificationService.getAll();
      setNotifications(data.notifications);
    } catch (err) {
      const error = err as { response?: { data?: { message?: string } } };
      setError(error.response?.data?.message || "Failed to load notifications");
    } finally {
      setIsLoading(false);
    }
  };

  const handleMarkAsRead = async (id: string) => {
    try {
      await notificationService.markAsRead(id);
      setNotifications(
        notifications.map((n) => (n.id === id ? { ...n, isRead: true } : n))
      );
    } catch {
      console.error("Failed to mark notification as read");
    }
  };

  const getNotificationIcon = (type: string) => {
    const icons: Record<string, string> = {
      CREDIT_APPROVED: "✅",
      CREDIT_REJECTED: "❌",
      CREDIT_DISBURSED: "💰",
      DEPOSIT: "⬇️",
      WITHDRAWAL: "⬆️",
      ACCOUNT: "👤",
      SYSTEM: "ℹ️",
    };
    return icons[type] || "ℹ️";
  };

  if (isLoading) {
    return (
      <Layout>
        <div className="loading-container">
          <div className="spinner"></div>
          <p>Loading notifications...</p>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="notifications-container">
        <h1>Notifications</h1>

        {error && <div className="error-message">{error}</div>}

        {notifications.length > 0 ? (
          <div className="notifications-list">
            {notifications.map((notification) => (
              <div
                key={notification.id}
                className={`notification-item ${
                  notification.isRead ? "read" : "unread"
                }`}
                onClick={() =>
                  !notification.isRead && handleMarkAsRead(notification.id)
                }
              >
                <div className="notification-icon">
                  {getNotificationIcon(notification.type)}
                </div>
                <div className="notification-content">
                  <div className="notification-header">
                    <h3>{notification.title}</h3>
                    <span className="notification-time">
                      {new Date(notification.createdAt).toLocaleDateString()}{" "}
                      {new Date(notification.createdAt).toLocaleTimeString()}
                    </span>
                  </div>
                  <p>{notification.message}</p>
                </div>
                {!notification.isRead && (
                  <div className="unread-indicator"></div>
                )}
              </div>
            ))}
          </div>
        ) : (
          <div className="no-notifications">
            <span className="icon">🔔</span>
            <p>No notifications yet</p>
          </div>
        )}
      </div>
    </Layout>
  );
};
