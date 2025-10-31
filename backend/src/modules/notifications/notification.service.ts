import notificationRepository from "./notification.repository";
import { CreateNotificationDto } from "./notification.dto";
import { Notification } from "./notification.entity";

export class NotificationService {
  /**
   * Create a notification
   */
  async createNotification(data: CreateNotificationDto): Promise<Notification> {
    return await notificationRepository.create(data);
  }

  /**
   * Send notification (in-app)
   * In production, this could also trigger email/SMS notifications
   */
  async sendNotification(
    userId: string,
    title: string,
    message: string,
    type: "info" | "success" | "warning" | "error" = "info",
    category?: string,
    metadata?: Record<string, any>
  ): Promise<Notification> {
    const notificationData: CreateNotificationDto = {
      userId,
      title,
      message,
      type,
      category,
      metadata,
    };

    const notification = await this.createNotification(notificationData);

    // In production, add to queue for email/SMS processing
    // await this.queueEmailNotification(notification);

    return notification;
  }

  /**
   * Get user notifications
   */
  async getUserNotifications(userId: string): Promise<Notification[]> {
    return await notificationRepository.findByUserId(userId);
  }

  /**
   * Get unread notifications
   */
  async getUnreadNotifications(userId: string): Promise<Notification[]> {
    return await notificationRepository.findUnreadByUserId(userId);
  }

  /**
   * Mark notification as read
   */
  async markAsRead(notificationId: string): Promise<Notification | null> {
    return await notificationRepository.markAsRead(notificationId);
  }

  /**
   * Mark all notifications as read
   */
  async markAllAsRead(userId: string): Promise<void> {
    await notificationRepository.markAllAsRead(userId);
  }

  /**
   * Delete notification
   */
  async deleteNotification(notificationId: string): Promise<void> {
    await notificationRepository.delete(notificationId);
  }

  /**
   * Get unread count
   */
  async getUnreadCount(userId: string): Promise<number> {
    return await notificationRepository.countUnread(userId);
  }

  /**
   * Send welcome notification
   */
  async sendWelcomeNotification(
    userId: string,
    userName: string
  ): Promise<Notification> {
    return await this.sendNotification(
      userId,
      "Welcome to Credit Jambo!",
      `Hello ${userName}! Welcome to Credit Jambo. Start managing your finances today.`,
      "success",
      "welcome"
    );
  }

  /**
   * Send credit request notification
   */
  async sendCreditRequestNotification(
    userId: string,
    amount: number
  ): Promise<Notification> {
    return await this.sendNotification(
      userId,
      "Credit Request Received",
      `Your credit request for RWF ${amount.toLocaleString()} has been received and is under review.`,
      "info",
      "credit"
    );
  }

  /**
   * Send credit approval notification
   */
  async sendCreditApprovalNotification(
    userId: string,
    approvedAmount: number
  ): Promise<Notification> {
    return await this.sendNotification(
      userId,
      "Credit Request Approved!",
      `Congratulations! Your credit request for RWF ${approvedAmount.toLocaleString()} has been approved.`,
      "success",
      "credit"
    );
  }

  /**
   * Send credit rejection notification
   */
  async sendCreditRejectionNotification(
    userId: string,
    reason: string
  ): Promise<Notification> {
    return await this.sendNotification(
      userId,
      "Credit Request Update",
      `Your credit request has been declined. Reason: ${reason}`,
      "warning",
      "credit"
    );
  }

  /**
   * Send transaction notification
   */
  async sendTransactionNotification(
    userId: string,
    type: string,
    amount: number
  ): Promise<Notification> {
    const typeText = type === "deposit" ? "Deposit" : "Withdrawal";
    return await this.sendNotification(
      userId,
      `${typeText} Successful`,
      `Your ${type} of RWF ${amount.toLocaleString()} has been processed successfully.`,
      "success",
      "transaction"
    );
  }

  /**
   * Mock email notification (would use a real email service in production)
   */
  private async queueEmailNotification(
    notification: Notification
  ): Promise<void> {
    // In production, this would add to a queue (e.g., Bull, RabbitMQ)
    // for background processing and actual email sending
    console.log(
      `[Email Queue] Notification ${notification.id} queued for email delivery`
    );
  }
}

export default new NotificationService();
