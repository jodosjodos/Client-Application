import creditRepository from "./credit.repository";
import {
  CreateCreditRequestDto,
  ApproveCreditDto,
  RejectCreditDto,
  DisburseCreditDto,
} from "./credit.dto";
import { CreditRequest, CreditRepayment } from "./credit.entity";

export class CreditService {
  /**
   * Calculate credit score based on user data (simplified)
   * In production, this would use more sophisticated algorithms
   */
  private calculateCreditScore(
    userId: string,
    requestedAmount: number
  ): number {
    // Simplified credit scoring logic
    // In reality, this would consider: payment history, credit utilization,
    // length of credit history, types of credit, recent inquiries, etc.

    const baseScore = 600;
    const amountFactor =
      requestedAmount < 100000 ? 50 : requestedAmount < 500000 ? 30 : 10;
    const randomVariation = Math.floor(Math.random() * 100) - 50;

    const score = Math.min(
      Math.max(baseScore + amountFactor + randomVariation, 300),
      850
    );
    return score;
  }

  /**
   * Generate unique reference
   */
  private generateReference(prefix: string): string {
    const timestamp = Date.now().toString();
    const random = Math.floor(Math.random() * 10000)
      .toString()
      .padStart(4, "0");
    return `${prefix}-${timestamp}-${random}`;
  }

  /**
   * Request credit
   */
  async requestCredit(
    requestData: CreateCreditRequestDto
  ): Promise<CreditRequest> {
    // Calculate credit score
    const creditScore = this.calculateCreditScore(
      requestData.userId,
      requestData.requestedAmount
    );

    const creditRequest = await creditRepository.createCreditRequest({
      ...requestData,
      repaymentPeriodMonths: requestData.repaymentPeriodMonths || 6,
    });

    // Update with credit score
    return (await creditRepository.updateCreditRequest(creditRequest.id, {
      creditScore,
    }))!;
  }

  /**
   * Approve credit request
   */
  async approveCredit(
    approvalData: ApproveCreditDto,
    approvedBy: string
  ): Promise<CreditRequest> {
    const { creditRequestId, approvedAmount, interestRate, creditScore } =
      approvalData;

    const creditRequest = await creditRepository.findCreditRequestById(
      creditRequestId
    );
    if (!creditRequest) {
      throw new Error("Credit request not found");
    }

    if (creditRequest.status !== "pending") {
      throw new Error("Only pending credit requests can be approved");
    }

    const updateData: Partial<CreditRequest> = {
      status: "approved",
      approvedAmount,
      approvedBy,
      approvedAt: new Date(),
    };

    if (interestRate !== undefined) {
      updateData.interestRate = interestRate;
    }

    if (creditScore !== undefined) {
      updateData.creditScore = creditScore;
    }

    return (await creditRepository.updateCreditRequest(
      creditRequestId,
      updateData
    ))!;
  }

  /**
   * Reject credit request
   */
  async rejectCredit(rejectionData: RejectCreditDto): Promise<CreditRequest> {
    const { creditRequestId, rejectionReason } = rejectionData;

    const creditRequest = await creditRepository.findCreditRequestById(
      creditRequestId
    );
    if (!creditRequest) {
      throw new Error("Credit request not found");
    }

    if (creditRequest.status !== "pending") {
      throw new Error("Only pending credit requests can be rejected");
    }

    return (await creditRepository.updateCreditRequest(creditRequestId, {
      status: "rejected",
      rejectionReason,
    }))!;
  }

  /**
   * Disburse approved credit
   */
  async disburseCredit(
    disburseData: DisburseCreditDto
  ): Promise<CreditRequest> {
    const { creditRequestId } = disburseData;

    const creditRequest = await creditRepository.findCreditRequestById(
      creditRequestId
    );
    if (!creditRequest) {
      throw new Error("Credit request not found");
    }

    if (creditRequest.status !== "approved") {
      throw new Error("Only approved credit requests can be disbursed");
    }

    return (await creditRepository.updateCreditRequest(creditRequestId, {
      status: "disbursed",
      disbursedAt: new Date(),
    }))!;
  }

  /**
   * Make a repayment
   */
  async makeRepayment(
    creditRequestId: string,
    userId: string,
    amount: number,
    notes?: string
  ): Promise<{ repayment: CreditRepayment; creditRequest: CreditRequest }> {
    const creditRequest = await creditRepository.findCreditRequestById(
      creditRequestId
    );
    if (!creditRequest) {
      throw new Error("Credit request not found");
    }

    if (
      creditRequest.status !== "disbursed" &&
      creditRequest.status !== "completed"
    ) {
      throw new Error("Credit must be disbursed before repayment");
    }

    if (amount <= 0) {
      throw new Error("Repayment amount must be greater than zero");
    }

    // Calculate total amount to be repaid (principal + interest)
    const principal = Number(
      creditRequest.approvedAmount || creditRequest.requestedAmount
    );
    const interest = (principal * Number(creditRequest.interestRate)) / 100;
    const totalAmount = principal + interest;

    // Get total already repaid
    const totalRepaid = await creditRepository.getTotalRepaidAmount(
      creditRequestId
    );

    // Check if repayment exceeds remaining balance
    const remaining = totalAmount - totalRepaid;
    if (amount > remaining) {
      throw new Error(
        `Repayment amount exceeds remaining balance of ${remaining}`
      );
    }

    // Create repayment
    const repayment = await creditRepository.createRepayment({
      creditRequestId,
      userId,
      amount,
      notes: notes || "",
      reference: this.generateReference("REP"),
      status: "completed",
    });

    // Update credit request status if fully repaid
    const newTotalRepaid = totalRepaid + amount;
    if (newTotalRepaid >= totalAmount) {
      await creditRepository.updateCreditRequest(creditRequestId, {
        status: "completed",
      });
    }

    const updatedCreditRequest = (await creditRepository.findCreditRequestById(
      creditRequestId
    ))!;

    return { repayment, creditRequest: updatedCreditRequest };
  }

  /**
   * Get credit request details
   */
  async getCreditRequest(id: string): Promise<CreditRequest | null> {
    return await creditRepository.findCreditRequestById(id);
  }

  /**
   * Get user's credit requests
   */
  async getUserCreditRequests(userId: string): Promise<CreditRequest[]> {
    return await creditRepository.findCreditRequestsByUserId(userId);
  }

  /**
   * Get all credit requests (admin)
   */
  async getAllCreditRequests(): Promise<CreditRequest[]> {
    return await creditRepository.findAllCreditRequests();
  }

  /**
   * Get credit requests by status
   */
  async getCreditRequestsByStatus(
    status:
      | "pending"
      | "approved"
      | "rejected"
      | "disbursed"
      | "completed"
      | "defaulted"
  ): Promise<CreditRequest[]> {
    return await creditRepository.findCreditRequestsByStatus(status);
  }

  /**
   * Get repayment history
   */
  async getRepaymentHistory(
    creditRequestId: string
  ): Promise<CreditRepayment[]> {
    return await creditRepository.findRepaymentsByCreditRequestId(
      creditRequestId
    );
  }

  /**
   * Calculate outstanding balance
   */
  async getOutstandingBalance(creditRequestId: string): Promise<{
    principal: number;
    interest: number;
    totalAmount: number;
    totalRepaid: number;
    outstanding: number;
  }> {
    const creditRequest = await creditRepository.findCreditRequestById(
      creditRequestId
    );
    if (!creditRequest) {
      throw new Error("Credit request not found");
    }

    const principal = Number(
      creditRequest.approvedAmount || creditRequest.requestedAmount
    );
    const interest = (principal * Number(creditRequest.interestRate)) / 100;
    const totalAmount = principal + interest;
    const totalRepaid = await creditRepository.getTotalRepaidAmount(
      creditRequestId
    );
    const outstanding = totalAmount - totalRepaid;

    return {
      principal,
      interest,
      totalAmount,
      totalRepaid,
      outstanding,
    };
  }
}

export default new CreditService();
