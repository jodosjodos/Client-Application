import savingsRepository from "./savings.repository";
import {
  DepositDto,
  WithdrawalDto,
  CreateSavingsAccountDto,
} from "./savings.dto";
import { SavingsAccount, Transaction } from "./savings.entity";

export class SavingsService {
  /**
   * Generate unique account number
   */
  private generateAccountNumber(): string {
    const timestamp = Date.now().toString();
    const random = Math.floor(Math.random() * 10000)
      .toString()
      .padStart(4, "0");
    return `SAV${timestamp.slice(-8)}${random}`;
  }

  /**
   * Generate unique transaction reference
   */
  private generateReference(type: string): string {
    const timestamp = Date.now().toString();
    const random = Math.floor(Math.random() * 10000)
      .toString()
      .padStart(4, "0");
    return `${type.toUpperCase()}-${timestamp}-${random}`;
  }

  /**
   * Create a savings account for a user
   */
  async createSavingsAccount(
    userId: string,
    currency: string = "RWF"
  ): Promise<SavingsAccount> {
    // Check if user already has an account
    const existingAccount = await savingsRepository.findAccountByUserId(userId);
    if (existingAccount) {
      throw new Error("User already has a savings account");
    }

    const accountData: CreateSavingsAccountDto = {
      userId,
      accountNumber: this.generateAccountNumber(),
      balance: 0,
      currency,
    };

    return await savingsRepository.createAccount(accountData);
  }

  /**
   * Deposit money into savings account
   */
  async deposit(
    depositData: DepositDto
  ): Promise<{ account: SavingsAccount; transaction: Transaction }> {
    const { accountId, amount, description } = depositData;

    // Validate amount
    if (amount <= 0) {
      throw new Error("Deposit amount must be greater than zero");
    }

    // Find account
    const account = await savingsRepository.findAccountById(accountId);
    if (!account) {
      throw new Error("Savings account not found");
    }

    if (!account.isActive) {
      throw new Error("Account is inactive");
    }

    // Create transaction
    const transaction = await savingsRepository.createTransaction({
      accountId,
      userId: account.userId,
      type: "deposit",
      amount,
      description,
      reference: this.generateReference("DEP"),
      status: "pending",
    });

    try {
      // Update account balance
      const newBalance = Number(account.balance) + Number(amount);
      const updatedAccount = await savingsRepository.updateAccountBalance(
        accountId,
        newBalance
      );

      // Update transaction status
      await savingsRepository.updateTransactionStatus(
        transaction.id,
        "completed"
      );

      return {
        account: updatedAccount!,
        transaction: (await savingsRepository.findTransactionById(
          transaction.id
        ))!,
      };
    } catch (error) {
      // Mark transaction as failed
      await savingsRepository.updateTransactionStatus(transaction.id, "failed");
      throw error;
    }
  }

  /**
   * Withdraw money from savings account
   */
  async withdraw(
    withdrawalData: WithdrawalDto
  ): Promise<{ account: SavingsAccount; transaction: Transaction }> {
    const { accountId, amount, description } = withdrawalData;

    // Validate amount
    if (amount <= 0) {
      throw new Error("Withdrawal amount must be greater than zero");
    }

    // Find account
    const account = await savingsRepository.findAccountById(accountId);
    if (!account) {
      throw new Error("Savings account not found");
    }

    if (!account.isActive) {
      throw new Error("Account is inactive");
    }

    // Check sufficient balance
    if (Number(account.balance) < Number(amount)) {
      throw new Error("Insufficient balance");
    }

    // Create transaction
    const transaction = await savingsRepository.createTransaction({
      accountId,
      userId: account.userId,
      type: "withdrawal",
      amount,
      description,
      reference: this.generateReference("WDR"),
      status: "pending",
    });

    try {
      // Update account balance
      const newBalance = Number(account.balance) - Number(amount);
      const updatedAccount = await savingsRepository.updateAccountBalance(
        accountId,
        newBalance
      );

      // Update transaction status
      await savingsRepository.updateTransactionStatus(
        transaction.id,
        "completed"
      );

      return {
        account: updatedAccount!,
        transaction: (await savingsRepository.findTransactionById(
          transaction.id
        ))!,
      };
    } catch (error) {
      // Mark transaction as failed
      await savingsRepository.updateTransactionStatus(transaction.id, "failed");
      throw error;
    }
  }

  /**
   * Get account balance
   */
  async getBalance(accountId: string) {
    const account = await savingsRepository.findAccountById(accountId);
    if (!account) {
      throw new Error("Savings account not found");
    }

    // Get last transaction
    const transactions = await savingsRepository.findTransactionsByAccountId(
      accountId
    );
    const lastTransaction = transactions[0];

    return {
      accountId: account.id,
      accountNumber: account.accountNumber,
      balance: account.balance,
      currency: account.currency,
      lastTransaction: lastTransaction
        ? {
            type: lastTransaction.type,
            amount: lastTransaction.amount,
            date: lastTransaction.createdAt,
          }
        : null,
    };
  }

  /**
   * Get transaction history
   */
  async getTransactionHistory(accountId: string): Promise<Transaction[]> {
    return await savingsRepository.findTransactionsByAccountId(accountId);
  }

  /**
   * Get account by user ID
   */
  async getAccountByUserId(userId: string): Promise<SavingsAccount | null> {
    return await savingsRepository.findAccountByUserId(userId);
  }
}

export default new SavingsService();
