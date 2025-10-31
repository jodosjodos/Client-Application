import { useEffect, useState } from "react";
import { savingsService } from "../services/savingsService";
import type { SavingsAccount, Transaction } from "../services/savingsService";
import { Layout } from "../components/Layout";
import "../styles/Savings.css";

export const SavingsPage = () => {
  const [account, setAccount] = useState<SavingsAccount | null>(null);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [amount, setAmount] = useState("");
  const [activeTab, setActiveTab] = useState<"deposit" | "withdraw">("deposit");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const balanceData = await savingsService.getBalance();
      setAccount(balanceData.account);

      if (balanceData.account?.id) {
        const transactionsData = await savingsService.getTransactions(
          balanceData.account.id
        );
        setTransactions(transactionsData.transactions);
      }
    } catch (err) {
      const error = err as { response?: { data?: { message?: string } } };
      setError(error.response?.data?.message || "Failed to load savings data");
    }
  };

  const handleDeposit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSuccess("");
    setIsLoading(true);

    if (!account?.id) {
      setError("No account found");
      setIsLoading(false);
      return;
    }

    try {
      const result = await savingsService.deposit({
        accountId: account.id,
        amount: parseFloat(amount),
        description: `Deposit of ${amount} RWF`,
      });
      setAccount(result.account);
      setSuccess("Deposit successful!");
      setAmount("");
      await loadData(); // Reload transactions
    } catch (err) {
      const error = err as { response?: { data?: { message?: string } } };
      setError(error.response?.data?.message || "Deposit failed");
    } finally {
      setIsLoading(false);
    }
  };

  const handleWithdraw = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSuccess("");
    setIsLoading(true);

    if (!account?.id) {
      setError("No account found");
      setIsLoading(false);
      return;
    }

    try {
      const result = await savingsService.withdraw({
        accountId: account.id,
        amount: parseFloat(amount),
        description: `Withdrawal of ${amount} RWF`,
      });
      setAccount(result.account);
      setSuccess("Withdrawal successful!");
      setAmount("");
      await loadData(); // Reload transactions
    } catch (err) {
      const error = err as { response?: { data?: { message?: string } } };
      setError(error.response?.data?.message || "Withdrawal failed");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Layout>
      <div className="savings-container">
        <h1>Savings Account</h1>

        {/* Balance Card */}
        <div className="balance-card">
          <div className="balance-label">Current Balance</div>
          <div className="balance-amount">
            {account?.balance.toLocaleString() || "0"}{" "}
            {account?.currency || "RWF"}
          </div>
          <div className="account-number">
            Account: {account?.accountNumber || "N/A"}
          </div>
        </div>

        {/* Transaction Form */}
        <div className="transaction-form-card">
          <div className="tabs">
            <button
              className={`tab ${activeTab === "deposit" ? "active" : ""}`}
              onClick={() => setActiveTab("deposit")}
            >
              Deposit
            </button>
            <button
              className={`tab ${activeTab === "withdraw" ? "active" : ""}`}
              onClick={() => setActiveTab("withdraw")}
            >
              Withdraw
            </button>
          </div>

          <form
            onSubmit={activeTab === "deposit" ? handleDeposit : handleWithdraw}
          >
            {error && <div className="error-message">{error}</div>}
            {success && <div className="success-message">{success}</div>}

            <div className="form-group">
              <label htmlFor="amount">Amount (RWF)</label>
              <input
                id="amount"
                type="number"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder="Enter amount"
                min="100"
                step="100"
                required
              />
            </div>

            <button
              type="submit"
              className="btn btn-primary"
              disabled={isLoading}
            >
              {isLoading
                ? "Processing..."
                : activeTab === "deposit"
                ? "Deposit Money"
                : "Withdraw Money"}
            </button>
          </form>
        </div>

        {/* Transaction History */}
        <div className="transaction-history">
          <h2>Transaction History</h2>
          {transactions.length > 0 ? (
            <div className="transactions-table">
              <table>
                <thead>
                  <tr>
                    <th>Date</th>
                    <th>Type</th>
                    <th>Amount</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {transactions.map((transaction) => (
                    <tr key={transaction.id}>
                      <td>
                        {new Date(transaction.createdAt).toLocaleString()}
                      </td>
                      <td>
                        <span
                          className={`badge ${transaction.type.toLowerCase()}`}
                        >
                          {transaction.type}
                        </span>
                      </td>
                      <td
                        className={
                          transaction.type === "DEPOSIT"
                            ? "positive"
                            : "negative"
                        }
                      >
                        {transaction.type === "DEPOSIT" ? "+" : "-"}
                        {transaction.amount.toLocaleString()}{" "}
                        {transaction.currency}
                      </td>
                      <td>
                        <span className="badge status">
                          {transaction.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <p className="no-data">No transactions yet</p>
          )}
        </div>
      </div>
    </Layout>
  );
};
