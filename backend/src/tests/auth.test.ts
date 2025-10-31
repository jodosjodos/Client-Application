import authService from "../modules/auth/auth.service";
import userRepository from "../modules/users/users.repository";

// Mock user repository
jest.mock("../modules/users/users.repository");

describe("Auth Service", () => {
  describe("login", () => {
    it("should successfully login with valid credentials", async () => {
      const mockUser = {
        id: "123",
        email: "test@example.com",
        password: "$2a$10$hashedpassword",
        role: "customer",
        isActive: true,
        comparePassword: jest.fn().mockResolvedValue(true),
      };

      (userRepository.findByEmail as jest.Mock).mockResolvedValue(mockUser);
      (userRepository.updateLastLogin as jest.Mock).mockResolvedValue(mockUser);

      const result = await authService.login({
        email: "test@example.com",
        password: "password123",
      });

      expect(result).toHaveProperty("tokens");
      expect(result).toHaveProperty("user");
      expect(result.tokens).toHaveProperty("accessToken");
      expect(result.tokens).toHaveProperty("refreshToken");
    });

    it("should throw error for invalid email", async () => {
      (userRepository.findByEmail as jest.Mock).mockResolvedValue(null);

      await expect(
        authService.login({
          email: "invalid@example.com",
          password: "password123",
        })
      ).rejects.toThrow("Invalid email or password");
    });

    it("should throw error for inactive user", async () => {
      const mockUser = {
        id: "123",
        email: "test@example.com",
        isActive: false,
      };

      (userRepository.findByEmail as jest.Mock).mockResolvedValue(mockUser);

      await expect(
        authService.login({
          email: "test@example.com",
          password: "password123",
        })
      ).rejects.toThrow("Your account has been deactivated");
    });
  });

  describe("validateToken", () => {
    it("should validate a valid token", () => {
      const payload = {
        userId: "123",
        email: "test@example.com",
        role: "customer",
      };

      const token = authService["generateTokens"](payload).accessToken;
      const decoded = authService.validateToken(token);

      expect(decoded.userId).toBe(payload.userId);
      expect(decoded.email).toBe(payload.email);
      expect(decoded.role).toBe(payload.role);
    });

    it("should throw error for invalid token", () => {
      expect(() => {
        authService.validateToken("invalid-token");
      }).toThrow("Invalid token");
    });
  });
});

describe("User Registration", () => {
  it("should create a new user successfully", async () => {
    const mockUser = {
      id: "456",
      firstName: "John",
      lastName: "Doe",
      email: "john@example.com",
      role: "customer",
    };

    (userRepository.create as jest.Mock).mockResolvedValue(mockUser);

    const result = await authService.register({
      firstName: "John",
      lastName: "Doe",
      email: "john@example.com",
      password: "password123",
      phoneNumber: "+250788123456",
    });

    expect(result).toHaveProperty("tokens");
    expect(result).toHaveProperty("user");
    expect(result.user.email).toBe("john@example.com");
  });
});
