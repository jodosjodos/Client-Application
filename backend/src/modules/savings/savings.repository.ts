import { Repository } from "typeorm";
import { SavingsAccount, Transaction } from "./savings.entity";
import AppDataSource from "../../config/database";
import { CreateSavingsAccountDto, CreateTransactionDto } from "./savings.dto";

export class SavingsRepository {
  private savingsRepo: Repository<SavingsAccount>;
  private transactionRepo: Repository<Transaction>;

  constructor() {
    this.savingsRepo = AppDataSource.getRepository(SavingsAccount);
    this.transactionRepo = AppDataSource.getRepository(Transaction);
  }

  // Savings Account Methods
  async createAccount(data: CreateSavingsAccountDto): Promise<SavingsAccount> {
    const account = this.savingsRepo.create(data);
    return await this.savingsRepo.save(account);
  }

  async findAccountById(id: string): Promise<SavingsAccount | null> {
    return await this.savingsRepo.findOne({
      where: { id },
      relations: ["user"],
    });
  }

  async findAccountByUserId(userId: string): Promise<SavingsAccount | null> {
    return await this.savingsRepo.findOne({
      where: { userId },
      relations: ["user"],
    });
  }

  async findAccountByNumber(
    accountNumber: string
  ): Promise<SavingsAccount | null> {
    return await this.savingsRepo.findOne({ where: { accountNumber } });
  }

  async updateAccountBalance(
    id: string,
    balance: number
  ): Promise<SavingsAccount | null> {
    await this.savingsRepo.update(id, { balance });
    return await this.findAccountById(id);
  }

  async updateAccount(
    id: string,
    data: Partial<SavingsAccount>
  ): Promise<SavingsAccount | null> {
    await this.savingsRepo.update(id, data);
    return await this.findAccountById(id);
  }

  // Transaction Methods
  async createTransaction(data: CreateTransactionDto): Promise<Transaction> {
    const transaction = this.transactionRepo.create(data);
    return await this.transactionRepo.save(transaction);
  }

  async findTransactionById(id: string): Promise<Transaction | null> {
    return await this.transactionRepo.findOne({
      where: { id },
      relations: ["account", "user"],
    });
  }

  async findTransactionsByAccountId(accountId: string): Promise<Transaction[]> {
    return await this.transactionRepo.find({
      where: { accountId },
      order: { createdAt: "DESC" },
    });
  }

  async findTransactionsByUserId(userId: string): Promise<Transaction[]> {
    return await this.transactionRepo.find({
      where: { userId },
      order: { createdAt: "DESC" },
    });
  }

  async updateTransactionStatus(
    id: string,
    status: "pending" | "completed" | "failed"
  ): Promise<Transaction | null> {
    await this.transactionRepo.update(id, { status });
    return await this.findTransactionById(id);
  }

  async findAllAccounts(): Promise<SavingsAccount[]> {
    return await this.savingsRepo.find({ relations: ["user"] });
  }
}

export default new SavingsRepository();
