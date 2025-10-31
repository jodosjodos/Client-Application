import { Repository } from "typeorm";
import { User } from "./users.entity";
import {
  CreateUserDto,
  UpdateUserDto,
  AddDeviceDto,
  ApproveDeviceDto,
} from "./users.dto";
import AppDataSource from "../../config/database";

export class UserRepository {
  private repository: Repository<User>;

  constructor() {
    this.repository = AppDataSource.getRepository(User);
  }

  /**
   * Create a new user
   * @param userData User data to create
   * @returns Created user
   */
  async create(userData: CreateUserDto): Promise<User> {
    try {
      const user = this.repository.create(userData);
      return await this.repository.save(user);
    } catch (error: any) {
      if (error.code === "23505") {
        // PostgreSQL unique violation
        throw new Error("User with this email already exists");
      }
      throw error;
    }
  }

  /**
   * Find user by ID
   * @param id User ID
   * @returns User if found, null otherwise
   */
  async findById(id: string): Promise<User | null> {
    return await this.repository.findOne({ where: { id } });
  }

  /**
   * Find user by email
   * @param email User email
   * @returns User if found, null otherwise
   */
  async findByEmail(email: string): Promise<User | null> {
    return await this.repository
      .createQueryBuilder("user")
      .where("user.email = :email", { email })
      .addSelect("user.password")
      .getOne();
  }

  /**
   * Update user by ID
   * @param id User ID
   * @param updateData Data to update
   * @returns Updated user
   */
  async update(id: string, updateData: UpdateUserDto): Promise<User | null> {
    await this.repository.update(id, updateData);
    return await this.findById(id);
  }

  /**
   * Delete user by ID
   * @param id User ID
   * @returns Deleted user
   */
  async delete(id: string): Promise<User | null> {
    const user = await this.findById(id);
    if (user) {
      await this.repository.remove(user);
    }
    return user;
  }

  /**
   * Find all users
   * @returns Array of users
   */
  async findAll(): Promise<User[]> {
    return await this.repository.find();
  }

  /**
   * Add a device to user
   * @param userId User ID
   * @param deviceData Device data
   * @returns Updated user
   */
  async addDevice(
    userId: string,
    deviceData: AddDeviceDto
  ): Promise<User | null> {
    const user = await this.findById(userId);
    if (!user) {
      throw new Error("User not found");
    }

    const deviceExists = user.devices.some(
      (device) => device.deviceId === deviceData.deviceId
    );

    if (deviceExists) {
      // Update existing device
      user.devices = user.devices.map((device) =>
        device.deviceId === deviceData.deviceId
          ? {
              ...device,
              deviceName: deviceData.deviceName,
              lastUsed: new Date(),
            }
          : device
      );
    } else {
      // Add new device
      user.devices.push({
        ...deviceData,
        lastUsed: new Date(),
        isApproved: false,
      });
    }

    return await this.repository.save(user);
  }

  /**
   * Approve or reject a device
   * @param userId User ID
   * @param deviceData Device approval data
   * @returns Updated user
   */
  async approveDevice(
    userId: string,
    deviceData: ApproveDeviceDto
  ): Promise<User | null> {
    const user = await this.findById(userId);
    if (!user) {
      throw new Error("User not found");
    }

    user.devices = user.devices.map((device) =>
      device.deviceId === deviceData.deviceId
        ? { ...device, isApproved: deviceData.isApproved, lastUsed: new Date() }
        : device
    );

    return await this.repository.save(user);
  }

  /**
   * Update last login time for user
   * @param userId User ID
   * @returns Updated user
   */
  async updateLastLogin(userId: string): Promise<User | null> {
    const user = await this.findById(userId);
    if (user) {
      user.lastLogin = new Date();
      return await this.repository.save(user);
    }
    return null;
  }
}

export default new UserRepository();
