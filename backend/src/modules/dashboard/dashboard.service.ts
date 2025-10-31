import AppDataSource from "../../config/database";
import { User } from "../users/users.entity";
import { SavingsAccount, Transaction } from "../savings/savings.entity";
import { CreditRequest, CreditRepayment } from "../credit/credit.entity";
import { Notification } from "../notifications/notification.entity";

export class DashboardService {
  /**
   * Get user dashboard statistics
   */
  async getUserDashboard(userId: string) {
    const userRepo = AppDataSource.getRepository(User);
    const savingsRepo = AppDataSource.getRepository(SavingsAccount);
    const transactionRepo = AppDataSource.getRepository(Transaction);
    const creditRepo = AppDataSource.getRepository(CreditRequest);
    const notificationRepo = AppDataSource.getRepository(Notification);

    // Get user info
    const user = await userRepo.findOne({ where: { id: userId } });

    // Get savings account
    const savingsAccount = await savingsRepo.findOne({ where: { userId } });

    // Get recent transactions
    const recentTransactions = await transactionRepo.find({
      where: { userId },
      order: { createdAt: "DESC" },
      take: 5,
    });

    // Get credit requests
    const creditRequests = await creditRepo.find({
      where: { userId },
      order: { createdAt: "DESC" },
    });

    // Get active credit (disbursed but not completed)
    const activeCredit = await creditRepo.findOne({
      where: { userId, status: "disbursed" },
    });

    // Get unread notifications count
    const unreadNotifications = await notificationRepo.count({
      where: { userId, isRead: false },
    });

    // Calculate total savings
    const totalSavings = savingsAccount ? Number(savingsAccount.balance) : 0;

    // Calculate total credit
    const totalCreditAmount = creditRequests.reduce(
      (sum, req) => sum + Number(req.approvedAmount || 0),
      0
    );

    // Calculate pending credit
    const pendingCredit = creditRequests
      .filter((req) => req.status === "pending")
      .reduce((sum, req) => sum + Number(req.requestedAmount), 0);

    return {
      user: {
        id: user?.id,
        name: `${user?.firstName} ${user?.lastName}`,
        email: user?.email,
        phoneNumber: user?.phoneNumber,
      },
      savings: {
        accountNumber: savingsAccount?.accountNumber,
        balance: totalSavings,
        currency: savingsAccount?.currency || "RWF",
      },
      credit: {
        totalBorrowed: totalCreditAmount,
        pendingRequests: pendingCredit,
        activeCredit: activeCredit
          ? {
              id: activeCredit.id,
              amount: Number(activeCredit.approvedAmount),
              interestRate: Number(activeCredit.interestRate),
              disbursedAt: activeCredit.disbursedAt,
            }
          : null,
      },
      recentTransactions,
      notifications: {
        unreadCount: unreadNotifications,
      },
      summary: {
        totalCreditRequests: creditRequests.length,
        approvedCredits: creditRequests.filter((r) => r.status === "approved")
          .length,
        completedCredits: creditRequests.filter((r) => r.status === "completed")
          .length,
        totalTransactions: recentTransactions.length,
      },
    };
  }

  /**
   * Get admin dashboard statistics
   */
  async getAdminDashboard() {
    const userRepo = AppDataSource.getRepository(User);
    const savingsRepo = AppDataSource.getRepository(SavingsAccount);
    const transactionRepo = AppDataSource.getRepository(Transaction);
    const creditRepo = AppDataSource.getRepository(CreditRequest);
    const repaymentRepo = AppDataSource.getRepository(CreditRepayment);

    // Total users
    const totalUsers = await userRepo.count();
    const activeUsers = await userRepo.count({ where: { isActive: true } });

    // Total savings accounts
    const totalSavingsAccounts = await savingsRepo.count();

    // Total savings balance
    const savingsBalance = await savingsRepo
      .createQueryBuilder("account")
      .select("SUM(account.balance)", "total")
      .getRawOne();

    // Transaction statistics
    const totalTransactions = await transactionRepo.count();
    const completedTransactions = await transactionRepo.count({
      where: { status: "completed" },
    });

    // Credit statistics
    const totalCreditRequests = await creditRepo.count();
    const pendingCreditRequests = await creditRepo.count({
      where: { status: "pending" },
    });
    const approvedCreditRequests = await creditRepo.count({
      where: { status: "approved" },
    });
    const disbursedCredits = await creditRepo.count({
      where: { status: "disbursed" },
    });

    // Total credit amount
    const creditAmount = await creditRepo
      .createQueryBuilder("credit")
      .select("SUM(credit.approvedAmount)", "total")
      .where("credit.approvedAmount IS NOT NULL")
      .getRawOne();

    // Total repayments
    const totalRepayments = await repaymentRepo
      .createQueryBuilder("repayment")
      .select("SUM(repayment.amount)", "total")
      .where("repayment.status = :status", { status: "completed" })
      .getRawOne();

    // Recent activities
    const recentCreditRequests = await creditRepo.find({
      relations: ["user"],
      order: { createdAt: "DESC" },
      take: 10,
    });

    const recentTransactions = await transactionRepo.find({
      relations: ["user"],
      order: { createdAt: "DESC" },
      take: 10,
    });

    return {
      users: {
        total: totalUsers,
        active: activeUsers,
        inactive: totalUsers - activeUsers,
      },
      savings: {
        totalAccounts: totalSavingsAccounts,
        totalBalance: parseFloat(savingsBalance?.total || "0"),
      },
      transactions: {
        total: totalTransactions,
        completed: completedTransactions,
        pending: totalTransactions - completedTransactions,
      },
      credit: {
        totalRequests: totalCreditRequests,
        pending: pendingCreditRequests,
        approved: approvedCreditRequests,
        disbursed: disbursedCredits,
        totalAmount: parseFloat(creditAmount?.total || "0"),
        totalRepayments: parseFloat(totalRepayments?.total || "0"),
      },
      recentActivities: {
        creditRequests: recentCreditRequests,
        transactions: recentTransactions,
      },
    };
  }

  /**
   * Get transaction analytics
   */
  async getTransactionAnalytics(userId?: string) {
    const transactionRepo = AppDataSource.getRepository(Transaction);

    const queryBuilder = transactionRepo
      .createQueryBuilder("transaction")
      .select("transaction.type", "type")
      .addSelect("COUNT(transaction.id)", "count")
      .addSelect("SUM(transaction.amount)", "totalAmount")
      .where("transaction.status = :status", { status: "completed" })
      .groupBy("transaction.type");

    if (userId) {
      queryBuilder.andWhere("transaction.userId = :userId", { userId });
    }

    const analytics = await queryBuilder.getRawMany();

    return analytics.map((item) => ({
      type: item.type,
      count: parseInt(item.count),
      totalAmount: parseFloat(item.totalAmount || "0"),
    }));
  }

  /**
   * Get credit analytics
   */
  async getCreditAnalytics() {
    const creditRepo = AppDataSource.getRepository(CreditRequest);

    const statusAnalytics = await creditRepo
      .createQueryBuilder("credit")
      .select("credit.status", "status")
      .addSelect("COUNT(credit.id)", "count")
      .addSelect("SUM(credit.requestedAmount)", "totalRequested")
      .addSelect("SUM(credit.approvedAmount)", "totalApproved")
      .groupBy("credit.status")
      .getRawMany();

    return statusAnalytics.map((item) => ({
      status: item.status,
      count: parseInt(item.count),
      totalRequested: parseFloat(item.totalRequested || "0"),
      totalApproved: parseFloat(item.totalApproved || "0"),
    }));
  }
}

export default new DashboardService();
