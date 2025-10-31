import { DataSource } from "typeorm";
import { CreditService } from "../modules/credit/credit.service";
import {
  CreditRequest,
  CreditRepayment,
} from "../modules/credit/credit.entity";
import { User } from "../modules/users/users.entity";
import { SavingsAccount, Transaction } from "../modules/savings/savings.entity";
import { BadRequestException, NotFoundException } from "../common/exceptions";

describe("CreditService", () => {
  let service: CreditService;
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
      entities: [
        User,
        SavingsAccount,
        Transaction,
        CreditRequest,
        CreditRepayment,
      ],
      synchronize: true,
    });

    await dataSource.initialize();
    service = new CreditService();

    // Create test user with savings history
    const userRepo = dataSource.getRepository(User);
    testUser = userRepo.create({
      firstName: "Credit",
      lastName: "Tester",
      email: "credit@test.com",
      phoneNumber: "+250788000010",
      password: "hashedpassword",
    });
    await userRepo.save(testUser);

    // Create savings account with balance
    const accountRepo = dataSource.getRepository(SavingsAccount);
    const account = accountRepo.create({
      user: testUser,
      balance: 50000,
    });
    await accountRepo.save(account);

    // Create some transaction history
    const transactionRepo = dataSource.getRepository(Transaction);
    for (let i = 0; i < 5; i++) {
      const transaction = transactionRepo.create({
        savingsAccount: account,
        amount: 10000,
        type: "DEPOSIT",
        balanceAfter: (i + 1) * 10000,
      });
      await transactionRepo.save(transaction);
    }
  });

  afterAll(async () => {
    await dataSource.destroy();
  });

  describe("requestCredit", () => {
    it("should create credit request and calculate credit score", async () => {
      const result = await service.requestCredit({
        userId: testUser.id,
        amount: 20000,
        repaymentPeriod: 6,
        purpose: "Business expansion",
      });

      expect(result).toBeDefined();
      expect(result.amount).toBe(20000);
      expect(result.repaymentPeriod).toBe(6);
      expect(result.creditScore).toBeGreaterThanOrEqual(300);
      expect(result.creditScore).toBeLessThanOrEqual(850);
      expect(result.status).toBe("PENDING");
    });

    it("should throw error for invalid amount", async () => {
      await expect(
        service.requestCredit({
          userId: testUser.id,
          amount: -5000,
          repaymentPeriod: 6,
          purpose: "Test",
        })
      ).rejects.toThrow(BadRequestException);
    });

    it("should throw error for invalid repayment period", async () => {
      await expect(
        service.requestCredit({
          userId: testUser.id,
          amount: 10000,
          repaymentPeriod: 0,
          purpose: "Test",
        })
      ).rejects.toThrow(BadRequestException);

      await expect(
        service.requestCredit({
          userId: testUser.id,
          amount: 10000,
          repaymentPeriod: 73,
          purpose: "Test",
        })
      ).rejects.toThrow(BadRequestException);
    });

    it("should not allow multiple pending requests", async () => {
      // First request
      await service.requestCredit({
        userId: testUser.id,
        amount: 15000,
        repaymentPeriod: 12,
        purpose: "First request",
      });

      // Second request should fail
      await expect(
        service.requestCredit({
          userId: testUser.id,
          amount: 10000,
          repaymentPeriod: 6,
          purpose: "Second request",
        })
      ).rejects.toThrow(BadRequestException);
    });
  });

  describe("getMyRequests", () => {
    it("should return user credit requests", async () => {
      const requests = await service.getMyRequests(testUser.id);

      expect(Array.isArray(requests)).toBe(true);
      expect(requests.length).toBeGreaterThan(0);
      expect(requests[0]).toHaveProperty("amount");
      expect(requests[0]).toHaveProperty("creditScore");
      expect(requests[0]).toHaveProperty("status");
    });
  });

  describe("credit score calculation", () => {
    it("should calculate higher score for users with good savings history", async () => {
      const request = await service.requestCredit({
        userId: testUser.id,
        amount: 10000,
        repaymentPeriod: 6,
        purpose: "Test",
      });

      // User has 50000 balance and 5 transactions, should have decent score
      expect(request.creditScore).toBeGreaterThan(500);
    });

    it("should calculate lower score for new users", async () => {
      const userRepo = dataSource.getRepository(User);
      const newUser = userRepo.create({
        firstName: "New",
        lastName: "User",
        email: "newcredit@test.com",
        phoneNumber: "+250788000011",
        password: "password",
      });
      await userRepo.save(newUser);

      const request = await service.requestCredit({
        userId: newUser.id,
        amount: 5000,
        repaymentPeriod: 3,
        purpose: "Emergency",
      });

      // New user with no history should have lower score
      expect(request.creditScore).toBeLessThan(500);
    });
  });

  describe("repayment", () => {
    let approvedRequest: CreditRequest;

    beforeEach(async () => {
      // Create and approve a credit request
      const creditRepo = dataSource.getRepository(CreditRequest);
      approvedRequest = creditRepo.create({
        user: testUser,
        amount: 30000,
        creditScore: 700,
        repaymentPeriod: 12,
        purpose: "Test repayment",
        status: "APPROVED",
        approvedAmount: 30000,
        outstandingBalance: 30000,
      });
      await creditRepo.save(approvedRequest);
    });

    it("should record repayment successfully", async () => {
      const result = await service.repay(
        approvedRequest.id,
        testUser.id,
        10000
      );

      expect(result).toBeDefined();
      expect(result.amount).toBe(10000);
      expect(result.creditRequest.outstandingBalance).toBe(20000);
    });

    it("should throw error for repayment exceeding outstanding balance", async () => {
      await expect(
        service.repay(approvedRequest.id, testUser.id, 40000)
      ).rejects.toThrow(BadRequestException);
    });

    it("should throw error for invalid repayment amount", async () => {
      await expect(
        service.repay(approvedRequest.id, testUser.id, -1000)
      ).rejects.toThrow(BadRequestException);

      await expect(
        service.repay(approvedRequest.id, testUser.id, 0)
      ).rejects.toThrow(BadRequestException);
    });
  });
});
