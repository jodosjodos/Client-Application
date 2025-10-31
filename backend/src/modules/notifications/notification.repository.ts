import { Repository } from "typeorm";
import { Notification } from "./notification.entity";
import AppDataSource from "../../config/database";
import { CreateNotificationDto } from "./notification.dto";

export class NotificationRepository {
  private repository: Repository<Notification>;

  constructor() {
    this.repository = AppDataSource.getRepository(Notification);
  }

  async create(data: CreateNotificationDto): Promise<Notification> {
    const notification = this.repository.create(data);
    return await this.repository.save(notification);
  }

  async findById(id: string): Promise<Notification | null> {
    return await this.repository.findOne({ where: { id } });
  }

  async findByUserId(userId: string): Promise<Notification[]> {
    return await this.repository.find({
      where: { userId },
      order: { createdAt: "DESC" },
    });
  }

  async findUnreadByUserId(userId: string): Promise<Notification[]> {
    return await this.repository.find({
      where: { userId, isRead: false },
      order: { createdAt: "DESC" },
    });
  }

  async markAsRead(id: string): Promise<Notification | null> {
    await this.repository.update(id, { isRead: true, readAt: new Date() });
    return await this.findById(id);
  }

  async markAllAsRead(userId: string): Promise<void> {
    await this.repository.update(
      { userId, isRead: false },
      { isRead: true, readAt: new Date() }
    );
  }

  async delete(id: string): Promise<void> {
    await this.repository.delete(id);
  }

  async countUnread(userId: string): Promise<number> {
    return await this.repository.count({
      where: { userId, isRead: false },
    });
  }
}

export default new NotificationRepository();
