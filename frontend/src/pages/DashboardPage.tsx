import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { dashboardService } from "../services/dashboardService";
import type { DashboardSummary } from "../services/dashboardService";
import { Layout } from "../components/Layout";
import "../styles/Dashboard.css";

export const DashboardPage = () => {
  const [summary, setSummary] = useState<DashboardSummary | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    loadDashboard();
  }, []);

  const loadDashboard = async () => {
    try {
      const data = await dashboardService.getSummary();
      setSummary(data);
      console.log("====================================");
      console.log(data);
      console.log("====================================");
    } catch (err) {
      const error = err as { response?: { data?: { message?: string } } };
      setError(error.response?.data?.message || "Failed to load dashboard");
    } finally {
      setIsLoading(false);
    }
  };

  if (isLoading) {
    return (
      <Layout>
        <div className="loading-container">
          <div className="spinner"></div>
          <p>Loading dashboard...</p>
        </div>
      </Layout>
    );
  }

  if (error) {
    return (
      <Layout>
        <div className="error-container">
          <p>{error}</p>
          <button onClick={loadDashboard} className="btn btn-primary">
            Retry
          </button>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="dashboard-container">
        <h1>Dashboard</h1>
        <p className="welcome-text">Welcome back, {summary?.user.name}!</p>

        <div className="stats-grid">
          {/* Savings Card */}
          <div className="stat-card savings-card">
            <div className="stat-header">
              <h3>Savings Account</h3>
              <span className="icon">💰</span>
            </div>
            <div className="stat-body">
              <div className="stat-main">
                <span className="label">Current Balance</span>
                <span className="value">
                  {summary?.savings.balance.toLocaleString()}{" "}
                  {summary?.savings.currency}
                </span>
              </div>
              {summary?.savings.accountNumber && (
                <div className="stat-details">
                  <div className="stat-item">
                    <span>Account Number</span>
                    <span>{summary.savings.accountNumber}</span>
                  </div>
                </div>
              )}
              <Link to="/savings" className="btn btn-primary">
                Manage Savings
              </Link>
            </div>
          </div>

          {/* Credit Card */}
          <div className="stat-card credit-card">
            <div className="stat-header">
              <h3>Credit Account</h3>
              <span className="icon">💳</span>
            </div>
            <div className="stat-body">
              <div className="stat-main">
                <span className="label">Total Borrowed</span>
                <span className="value">
                  {summary?.credit.totalBorrowed.toLocaleString()} RWF
                </span>
              </div>
              <div className="stat-details">
                <div className="stat-item">
                  <span>Pending Requests</span>
                  <span>
                    {summary?.credit.pendingRequests.toLocaleString()} RWF
                  </span>
                </div>
                <div className="stat-item">
                  <span>Total Requests</span>
                  <span>{summary?.summary.totalCreditRequests}</span>
                </div>
                <div className="stat-item">
                  <span>Approved Credits</span>
                  <span>{summary?.summary.approvedCredits}</span>
                </div>
              </div>
              <Link to="/credit" className="btn btn-primary">
                Request Credit
              </Link>
            </div>
          </div>
        </div>

        {/* Recent Transactions */}
        <div className="recent-transactions">
          <h2>Recent Transactions</h2>
          {summary?.recentTransactions &&
          summary.recentTransactions.length > 0 ? (
            <div className="transactions-list">
              {summary.recentTransactions.map((transaction) => (
                <div key={transaction.id} className="transaction-item">
                  <div className="transaction-icon">
                    {transaction.type === "DEPOSIT" ? "⬇️" : "⬆️"}
                  </div>
                  <div className="transaction-details">
                    <span className="transaction-type">{transaction.type}</span>
                    <span className="transaction-date">
                      {new Date(transaction.createdAt).toLocaleDateString()}
                    </span>
                  </div>
                  <div
                    className={`transaction-amount ${transaction.type.toLowerCase()}`}
                  >
                    {transaction.type === "DEPOSIT" ? "+" : "-"}
                    {transaction.amount.toLocaleString()} RWF
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="no-data">No recent transactions</p>
          )}
        </div>
      </div>
    </Layout>
  );
};
