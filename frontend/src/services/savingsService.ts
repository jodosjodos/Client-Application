import apiClient from "./api";

export interface SavingsAccount {
  id: string;
  accountNumber: string;
  balance: number;
  currency: string;
  isActive: boolean;
  createdAt: string;
}

export interface Transaction {
  id: string;
  type: "DEPOSIT" | "WITHDRAWAL";
  amount: number;
  currency: string;
  status: string;
  createdAt: string;
}

export interface DepositData {
  accountId: string;
  amount: number;
  description: string;
}

export interface WithdrawData {
  accountId: string;
  amount: number;
  description: string;
}

export const savingsService = {
  getBalance: async (): Promise<{ account: SavingsAccount }> => {
    const response = await apiClient.get("/savings/account");
    return response.data;
  },

  deposit: async (
    data: DepositData
  ): Promise<{ transaction: Transaction; account: SavingsAccount }> => {
    const response = await apiClient.post("/savings/deposit", data);
    return response.data;
  },

  withdraw: async (
    data: WithdrawData
  ): Promise<{ transaction: Transaction; account: SavingsAccount }> => {
    const response = await apiClient.post("/savings/withdraw", data);
    return response.data;
  },

  getTransactions: async (
    accountId: string
  ): Promise<{ transactions: Transaction[] }> => {
    const response = await apiClient.get(`/savings/transactions/${accountId}`);
    return response.data;
  },
};
