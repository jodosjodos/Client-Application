import jwt, { SignOptions } from "jsonwebtoken";
import { User } from "../users/users.entity";
import userRepository from "../users/users.repository";
import { LoginUserDto, AddDeviceDto } from "../users/users.dto";

export interface TokenPayload {
  userId: string;
  email: string;
  role: string;
  deviceId?: string;
}

export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
}

export class AuthService {
  private readonly JWT_SECRET: string;
  private readonly JWT_REFRESH_SECRET: string;
  private readonly JWT_EXPIRES_IN: string;
  private readonly JWT_REFRESH_EXPIRES_IN: string;

  constructor() {
    this.JWT_SECRET = process.env.JWT_SECRET || "your-secret-key";
    this.JWT_REFRESH_SECRET =
      process.env.JWT_REFRESH_SECRET || "your-refresh-secret-key";
    this.JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || "1h";
    this.JWT_REFRESH_EXPIRES_IN = process.env.JWT_REFRESH_EXPIRES_IN || "7d";
  }

  /**
   * Login user with email and password
   * @param loginData Login data
   * @returns Auth tokens and user data
   */
  async login(
    loginData: LoginUserDto
  ): Promise<{ tokens: AuthTokens; user: User }> {
    const { email, password, deviceId, deviceName } = loginData;

    // Find user by email
    const user = await userRepository.findByEmail(email);
    if (!user) {
      throw new Error("Invalid email or password");
    }

    // Check if user is active
    if (!user.isActive) {
      throw new Error("Your account has been deactivated");
    }

    // Verify password
    const isPasswordValid = await user.comparePassword(password);
    if (!isPasswordValid) {
      throw new Error("Invalid email or password");
    }

    // Handle device tracking if provided
    if (deviceId && deviceName) {
      const deviceData: AddDeviceDto = { deviceId, deviceName };
      await userRepository.addDevice(user.id, deviceData);

      // Check if device is approved
      const updatedUser = await userRepository.findById(user.id);
      if (updatedUser) {
        const device = updatedUser.devices.find((d) => d.deviceId === deviceId);
        if (device && !device.isApproved) {
          throw new Error(
            "This device is not approved. Please contact support."
          );
        }
      }
    }

    // Update last login time
    await userRepository.updateLastLogin(user.id);

    // Generate tokens
    const tokens = this.generateTokens({
      userId: user.id,
      email: user.email,
      role: user.role,
      deviceId,
    });

    return { tokens, user };
  }

  /**
   * Register a new user
   * @param userData User data
   * @returns Auth tokens and user data
   */
  async register(userData: any): Promise<{ tokens: AuthTokens; user: User }> {
    // Create user
    const user = await userRepository.create(userData);

    // Generate tokens
    const tokens = this.generateTokens({
      userId: user.id,
      email: user.email,
      role: user.role,
    });

    return { tokens, user };
  }

  /**
   * Refresh access token using refresh token
   * @param refreshToken Refresh token
   * @returns New auth tokens
   */
  async refreshToken(refreshToken: string): Promise<AuthTokens> {
    try {
      // Verify refresh token
      const decoded = jwt.verify(
        refreshToken,
        this.JWT_REFRESH_SECRET
      ) as TokenPayload;

      // Find user
      const user = await userRepository.findById(decoded.userId);
      if (!user) {
        throw new Error("User not found");
      }

      // Check if user is active
      if (!user.isActive) {
        throw new Error("Your account has been deactivated");
      }

      // Generate new tokens
      return this.generateTokens({
        userId: user.id,
        email: user.email,
        role: user.role,
        deviceId: decoded.deviceId,
      });
    } catch (error) {
      throw new Error("Invalid refresh token");
    }
  }

  /**
   * Validate access token
   * @param token Access token
   * @returns Token payload
   */
  validateToken(token: string): TokenPayload {
    try {
      return jwt.verify(token, this.JWT_SECRET) as TokenPayload;
    } catch (error) {
      console.log('====================================');
      console.log(error);
      console.log('====================================');
      throw new Error("Invalid token");
    }
  }

  /**
   * Generate auth tokens
   * @param payload Token payload
   * @returns Auth tokens
   */
  private generateTokens(payload: TokenPayload): AuthTokens {
    const accessToken = jwt.sign(
      payload,
      this.JWT_SECRET as jwt.Secret,
      {
        expiresIn: this.JWT_EXPIRES_IN,
      } as SignOptions
    );

    const refreshToken = jwt.sign(
      payload,
      this.JWT_REFRESH_SECRET as jwt.Secret,
      {
        expiresIn: this.JWT_REFRESH_EXPIRES_IN,
      } as SignOptions
    );

    return { accessToken, refreshToken };
  }
}

export default new AuthService();
