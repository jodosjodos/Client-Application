import { Repository } from "typeorm";
import { CreditRequest, CreditRepayment } from "./credit.entity";
import AppDataSource from "../../config/database";
import { CreateCreditRequestDto, CreateRepaymentDto } from "./credit.dto";

export class CreditRepository {
  private creditRequestRepo: Repository<CreditRequest>;
  private repaymentRepo: Repository<CreditRepayment>;

  constructor() {
    this.creditRequestRepo = AppDataSource.getRepository(CreditRequest);
    this.repaymentRepo = AppDataSource.getRepository(CreditRepayment);
  }

  // Credit Request Methods
  async createCreditRequest(
    data: CreateCreditRequestDto
  ): Promise<CreditRequest> {
    const request = this.creditRequestRepo.create(data);
    return await this.creditRequestRepo.save(request);
  }

  async findCreditRequestById(id: string): Promise<CreditRequest | null> {
    return await this.creditRequestRepo.findOne({
      where: { id },
      relations: ["user", "repayments"],
    });
  }

  async findCreditRequestsByUserId(userId: string): Promise<CreditRequest[]> {
    return await this.creditRequestRepo.find({
      where: { userId },
      relations: ["repayments"],
      order: { createdAt: "DESC" },
    });
  }

  async findAllCreditRequests(): Promise<CreditRequest[]> {
    return await this.creditRequestRepo.find({
      relations: ["user", "repayments"],
      order: { createdAt: "DESC" },
    });
  }

  async findCreditRequestsByStatus(
    status:
      | "pending"
      | "approved"
      | "rejected"
      | "disbursed"
      | "completed"
      | "defaulted"
  ): Promise<CreditRequest[]> {
    return await this.creditRequestRepo.find({
      where: { status },
      relations: ["user"],
      order: { createdAt: "DESC" },
    });
  }

  async updateCreditRequest(
    id: string,
    data: Partial<CreditRequest>
  ): Promise<CreditRequest | null> {
    await this.creditRequestRepo.update(id, data);
    return await this.findCreditRequestById(id);
  }

  // Repayment Methods
  async createRepayment(
    data: CreateRepaymentDto & { reference: string; status?: string }
  ): Promise<CreditRepayment> {
    const repayment = this.repaymentRepo.create({
      creditRequestId: data.creditRequestId,
      userId: data.userId,
      amount: data.amount,
      reference: data.reference,
      status: (data.status || "completed") as
        | "pending"
        | "completed"
        | "failed",
    });
    return await this.repaymentRepo.save(repayment);
  }

  async findRepaymentById(id: string): Promise<CreditRepayment | null> {
    return await this.repaymentRepo.findOne({
      where: { id },
      relations: ["creditRequest", "user"],
    });
  }

  async findRepaymentsByCreditRequestId(
    creditRequestId: string
  ): Promise<CreditRepayment[]> {
    return await this.repaymentRepo.find({
      where: { creditRequestId },
      order: { createdAt: "DESC" },
    });
  }

  async updateRepaymentStatus(
    id: string,
    status: "pending" | "completed" | "failed"
  ): Promise<CreditRepayment | null> {
    await this.repaymentRepo.update(id, { status });
    return await this.findRepaymentById(id);
  }

  async getTotalRepaidAmount(creditRequestId: string): Promise<number> {
    const result = await this.repaymentRepo
      .createQueryBuilder("repayment")
      .select("SUM(repayment.amount)", "total")
      .where("repayment.creditRequestId = :creditRequestId", {
        creditRequestId,
      })
      .andWhere("repayment.status = :status", { status: "completed" })
      .getRawOne();

    return parseFloat(result?.total || "0");
  }
}

export default new CreditRepository();
