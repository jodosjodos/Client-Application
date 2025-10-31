import apiClient from "./api";

export interface CreditRequest {
  id: string;
  requestedAmount: number;
  approvedAmount?: number;
  currency?: string;
  repaymentPeriodMonths: number;
  purpose: string;
  status:
    | "pending"
    | "approved"
    | "rejected"
    | "disbursed"
    | "completed"
    | "defaulted";
  creditScore?: number;
  interestRate?: number;
  disbursedAt?: string;
  approvedAt?: string;
  rejectionReason?: string;
  createdAt: string;
  updatedAt: string;
}

export interface CreditRequestData {
  amount: number;
  repaymentPeriod: number;
  purpose: string;
}

export interface RepaymentData {
  amount: number;
}

export const creditService = {
  requestCredit: async (
    data: CreditRequestData
  ): Promise<{ creditRequest: CreditRequest }> => {
    const response = await apiClient.post("/credit/request", {
      requestedAmount: data.amount,
      purpose: data.purpose,
      repaymentPeriodMonths: Math.ceil(data.repaymentPeriod / 30), // Convert days to months
    });
    return response.data;
  },

  getMyRequests: async (): Promise<{ creditRequests: CreditRequest[] }> => {
    const response = await apiClient.get("/credit/my-requests");
    // Backend returns { requests } but we want { creditRequests }
    return { creditRequests: response.data.requests || [] };
  },

  repay: async (
    id: string,
    data: RepaymentData
  ): Promise<{ message: string }> => {
    const response = await apiClient.post(`/credit/repay/${id}`, data);
    return response.data;
  },
};
