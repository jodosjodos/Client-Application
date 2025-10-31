import { useEffect, useState } from "react";
import { creditService } from "../services/creditService";
import type { CreditRequest } from "../services/creditService";
import { Layout } from "../components/Layout";
import "../styles/Credit.css";

export const CreditPage = () => {
  const [requests, setRequests] = useState<CreditRequest[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({
    amount: "",
    repaymentPeriod: "30",
    purpose: "",
  });
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    loadRequests();
  }, []);

  const loadRequests = async () => {
    try {
      const data = await creditService.getMyRequests();
      setRequests(data.creditRequests);
    } catch (err) {
      const error = err as { response?: { data?: { message?: string } } };
      setError(
        error.response?.data?.message || "Failed to load credit requests"
      );
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSuccess("");
    setIsLoading(true);

    try {
      await creditService.requestCredit({
        amount: parseFloat(formData.amount),
        repaymentPeriod: parseInt(formData.repaymentPeriod),
        purpose: formData.purpose,
      });
      setSuccess("Credit request submitted successfully!");
      setFormData({ amount: "", repaymentPeriod: "30", purpose: "" });
      setShowForm(false);
      await loadRequests();
    } catch (err) {
      const error = err as { response?: { data?: { message?: string } } };
      setError(
        error.response?.data?.message || "Failed to submit credit request"
      );
    } finally {
      setIsLoading(false);
    }
  };

  const getStatusColor = (status: string) => {
    const colors: Record<string, string> = {
      pending: "warning",
      approved: "success",
      rejected: "danger",
      disbursed: "info",
      completed: "success",
      defaulted: "danger",
    };
    return colors[status] || "default";
  };

  return (
    <Layout>
      <div className="credit-container">
        <div className="credit-header">
          <h1>Credit Requests</h1>
          <button
            onClick={() => setShowForm(!showForm)}
            className="btn btn-primary"
          >
            {showForm ? "Cancel" : "+ New Request"}
          </button>
        </div>

        {error && <div className="error-message">{error}</div>}
        {success && <div className="success-message">{success}</div>}

        {/* Request Form */}
        {showForm && (
          <div className="credit-form-card">
            <h2>Request Credit</h2>
            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label htmlFor="amount">Amount (RWF)</label>
                <input
                  id="amount"
                  type="number"
                  value={formData.amount}
                  onChange={(e) =>
                    setFormData({ ...formData, amount: e.target.value })
                  }
                  placeholder="Enter amount"
                  min="10000"
                  max="1000000"
                  step="1000"
                  required
                />
                <small>Minimum: 10,000 RWF | Maximum: 1,000,000 RWF</small>
              </div>

              <div className="form-group">
                <label htmlFor="repaymentPeriod">Repayment Period (days)</label>
                <select
                  id="repaymentPeriod"
                  value={formData.repaymentPeriod}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      repaymentPeriod: e.target.value,
                    })
                  }
                  required
                >
                  <option value="15">15 days</option>
                  <option value="30">30 days</option>
                  <option value="60">60 days</option>
                  <option value="90">90 days</option>
                </select>
              </div>

              <div className="form-group">
                <label htmlFor="purpose">Purpose</label>
                <textarea
                  id="purpose"
                  value={formData.purpose}
                  onChange={(e) =>
                    setFormData({ ...formData, purpose: e.target.value })
                  }
                  placeholder="What will you use this credit for?"
                  rows={4}
                  required
                />
              </div>

              <button
                type="submit"
                className="btn btn-primary"
                disabled={isLoading}
              >
                {isLoading ? "Submitting..." : "Submit Request"}
              </button>
            </form>
          </div>
        )}

        {/* Credit Requests List */}
        <div className="credit-requests">
          <h2>My Credit Requests</h2>
          {requests.length > 0 ? (
            <div className="requests-grid">
              {requests.map((request) => (
                <div key={request.id} className="request-card">
                  <div className="request-header">
                    <span
                      className={`status-badge ${getStatusColor(
                        request.status
                      )}`}
                    >
                      {request.status}
                    </span>
                    <span className="request-date">
                      {new Date(request.createdAt).toLocaleDateString()}
                    </span>
                  </div>
                  <div className="request-body">
                    <div className="request-amount">
                      {request.requestedAmount.toLocaleString()}{" "}
                      {request.currency || "RWF"}
                    </div>
                    <div className="request-details">
                      <div className="detail-item">
                        <span className="label">Repayment Period:</span>
                        <span>{request.repaymentPeriodMonths} months</span>
                      </div>
                      {request.creditScore && (
                        <div className="detail-item">
                          <span className="label">Credit Score:</span>
                          <span>{request.creditScore}</span>
                        </div>
                      )}
                      {request.approvedAmount && (
                        <div className="detail-item">
                          <span className="label">Approved Amount:</span>
                          <span>
                            {request.approvedAmount.toLocaleString()} RWF
                          </span>
                        </div>
                      )}
                      {request.interestRate && (
                        <div className="detail-item">
                          <span className="label">Interest Rate:</span>
                          <span>{request.interestRate}%</span>
                        </div>
                      )}
                      {request.disbursedAt && (
                        <div className="detail-item">
                          <span className="label">Disbursed Date:</span>
                          <span>
                            {new Date(request.disbursedAt).toLocaleDateString()}
                          </span>
                        </div>
                      )}
                      {request.rejectionReason && (
                        <div className="detail-item rejection">
                          <span className="label">Rejection Reason:</span>
                          <span>{request.rejectionReason}</span>
                        </div>
                      )}
                    </div>
                    <div className="request-purpose">
                      <strong>Purpose:</strong> {request.purpose}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="no-data">
              No credit requests yet. Click "New Request" to get started.
            </p>
          )}
        </div>
      </div>
    </Layout>
  );
};
