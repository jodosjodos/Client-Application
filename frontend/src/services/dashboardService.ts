import apiClient from "./api";

export interface Notification {
  id: string;
  type: string;
  title: string;
  message: string;
  isRead: boolean;
  createdAt: string;
}

export interface DashboardSummary {
  user: {
    id: string;
    name: string;
    email: string;
    phoneNumber: string;
  };
  savings: {
    accountNumber?: string;
    balance: number;
    currency: string;
  };
  credit: {
    totalBorrowed: number;
    pendingRequests: number;
    activeCredit: {
      id: string;
      amount: number;
      interestRate: number;
      disbursedAt: string;
    } | null;
  };
  recentTransactions: Array<{
    id: string;
    type: string;
    amount: number;
    createdAt: string;
  }>;
  notifications: {
    unreadCount: number;
  };
  summary: {
    totalCreditRequests: number;
    approvedCredits: number;
    completedCredits: number;
    totalTransactions: number;
  };
}

export const notificationService = {
  getAll: async (): Promise<{ notifications: Notification[] }> => {
    const response = await apiClient.get("/notifications");
    return response.data;
  },

  markAsRead: async (id: string): Promise<{ notification: Notification }> => {
    const response = await apiClient.put(`/notifications/${id}/read`);
    return response.data;
  },
};

export const dashboardService = {
  getSummary: async (): Promise<DashboardSummary> => {
    const response = await apiClient.get("/dashboard");
    return response.data;
  },
};
