import { DataSource } from "typeorm";
import { SavingsService } from "../modules/savings/savings.service";
import { SavingsAccount } from "../modules/savings/savings.entity";
import { Transaction } from "../modules/savings/savings.entity";
import { User } from "../modules/users/users.entity";
import { BadRequestException, NotFoundException } from "../common/exceptions";

describe("SavingsService", () => {
  let service: SavingsService;
  let dataSource: DataSource;
  let testUser: User;

  beforeAll(async () => {
    dataSource = new DataSource({
      type: "postgres",
      host: process.env.DB_HOST || "localhost",
      port: parseInt(process.env.DB_PORT || "5432"),
      username: process.env.DB_USERNAME || "postgres",
      password: process.env.DB_PASSWORD || "postgres",
      database: process.env.DB_DATABASE || "credit_jambo_test",
      entities: [User, SavingsAccount, Transaction],
      synchronize: true,
    });

    await dataSource.initialize();
    service = new SavingsService();

    // Create test user
    const userRepo = dataSource.getRepository(User);
    testUser = userRepo.create({
      firstName: "Test",
      lastName: "User",
      email: "test@savings.com",
      phoneNumber: "+250788000001",
      password: "hashedpassword",
    });
    await userRepo.save(testUser);
  });

  afterAll(async () => {
    await dataSource.destroy();
  });

  describe("deposit", () => {
    it("should create savings account and deposit successfully", async () => {
      const result = await service.deposit(testUser.id, 10000);

      expect(result).toBeDefined();
      expect(result.balance).toBe(10000);
      expect(result.transaction).toBeDefined();
      expect(result.transaction.amount).toBe(10000);
      expect(result.transaction.type).toBe("DEPOSIT");
    });

    it("should add to existing balance on subsequent deposit", async () => {
      await service.deposit(testUser.id, 5000);
      const result = await service.deposit(testUser.id, 3000);

      expect(result.balance).toBe(8000);
    });

    it("should throw error for invalid amount", async () => {
      await expect(service.deposit(testUser.id, -1000)).rejects.toThrow(
        BadRequestException
      );
      await expect(service.deposit(testUser.id, 0)).rejects.toThrow(
        BadRequestException
      );
    });
  });

  describe("withdraw", () => {
    beforeEach(async () => {
      // Reset balance to 10000 for each test
      const accountRepo = dataSource.getRepository(SavingsAccount);
      let account = await accountRepo.findOne({
        where: { user: { id: testUser.id } },
      });
      if (account) {
        account.balance = 10000;
        await accountRepo.save(account);
      }
    });

    it("should withdraw successfully with sufficient balance", async () => {
      const result = await service.withdraw(testUser.id, 3000);

      expect(result.balance).toBe(7000);
      expect(result.transaction.type).toBe("WITHDRAWAL");
      expect(result.transaction.amount).toBe(3000);
    });

    it("should throw error for insufficient balance", async () => {
      await expect(service.withdraw(testUser.id, 15000)).rejects.toThrow(
        BadRequestException
      );
    });

    it("should throw error for invalid amount", async () => {
      await expect(service.withdraw(testUser.id, -500)).rejects.toThrow(
        BadRequestException
      );
      await expect(service.withdraw(testUser.id, 0)).rejects.toThrow(
        BadRequestException
      );
    });

    it("should not allow withdrawing exact balance without leaving minimum", async () => {
      await expect(service.withdraw(testUser.id, 10000)).rejects.toThrow(
        BadRequestException
      );
    });
  });

  describe("getBalance", () => {
    it("should return current balance", async () => {
      const balance = await service.getBalance(testUser.id);
      expect(balance).toBeGreaterThanOrEqual(0);
    });

    it("should return 0 for user without savings account", async () => {
      const userRepo = dataSource.getRepository(User);
      const newUser = userRepo.create({
        firstName: "New",
        lastName: "User",
        email: "new@test.com",
        phoneNumber: "+250788000002",
        password: "password",
      });
      await userRepo.save(newUser);

      const balance = await service.getBalance(newUser.id);
      expect(balance).toBe(0);
    });
  });

  describe("getTransactions", () => {
    it("should return transaction history", async () => {
      const transactions = await service.getTransactions(testUser.id);

      expect(Array.isArray(transactions)).toBe(true);
      expect(transactions.length).toBeGreaterThan(0);
      expect(transactions[0]).toHaveProperty("amount");
      expect(transactions[0]).toHaveProperty("type");
      expect(transactions[0]).toHaveProperty("balanceAfter");
    });

    it("should return empty array for user without transactions", async () => {
      const userRepo = dataSource.getRepository(User);
      const newUser = userRepo.create({
        firstName: "Another",
        lastName: "User",
        email: "another@test.com",
        phoneNumber: "+250788000003",
        password: "password",
      });
      await userRepo.save(newUser);

      const transactions = await service.getTransactions(newUser.id);
      expect(transactions).toEqual([]);
    });
  });
});
