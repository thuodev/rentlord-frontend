import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { getPaymentsOverview } from "../api/dashboard";

const FILTERS = ["all", "pending", "processing", "paid"];

function formatMoney(amount) {
  return `KSh ${Number(amount).toLocaleString("en-KE")}`;
}

function formatDate(value) {
  return new Date(value).toLocaleDateString("en-KE", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function PaymentsPage() {
  const [payments, setPayments] = useState([]);
  const [filter, setFilter] = useState("all");
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");

  const load = async () => {
    try {
      setPayments(await getPaymentsOverview());
    } catch (err) {
      setError(err.response?.data?.error || "Could not load payments.");
    }
  };

  useEffect(() => {
    const init = async () => {
      await load();
      setLoading(false);
    };

    init();
  }, []);

  const handleRefresh = async () => {
    setError("");
    setRefreshing(true);
    await load();
    setRefreshing(false);
  };

  const visible =
    filter === "all" ? payments : payments.filter((p) => p.status === filter);

  const collected = visible
    .filter((p) => p.status === "paid")
    .reduce((sum, p) => sum + Number(p.amount), 0);

  return (
    <main>
      <h1>Payments</h1>

      <div>
        <label htmlFor="filter">Show: </label>
        <select
          id="filter"
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
        >
          {FILTERS.map((status) => (
            <option key={status} value={status}>
              {status === "all"
                ? "All payments"
                : status.charAt(0).toUpperCase() + status.slice(1)}
            </option>
          ))}
        </select>{" "}
        <button type="button" onClick={handleRefresh} disabled={refreshing}>
          {refreshing ? "Refreshing..." : "Refresh"}
        </button>
      </div>

      {error && <p role="alert">{error}</p>}
      {loading && <p>Loading...</p>}

      {!loading && !error && (
        <p>
          {visible.length} payment{visible.length === 1 ? "" : "s"}
          {" - "}
          {formatMoney(collected)} collected
        </p>
      )}

      {!loading && !error && visible.length === 0 && <p>No payments found.</p>}

      {visible.length > 0 && (
        <div className="table-wrap">
          <table className="payments-table">
            <thead>
              <tr>
                <th>Property</th>
                <th>Unit</th>
                <th>Tenant</th>
                <th>Month</th>
                <th>Amount</th>
                <th>Status</th>
                <th>Paid on</th>
              </tr>
            </thead>
            <tbody>
              {visible.map((payment) => (
                <tr key={payment.id}>
                  <td data-label="Property">
                    <Link to={`/properties/${payment.property_id}`}>
                      {payment.property_name}
                    </Link>
                  </td>
                  <td data-label="Unit">
                    <Link
                      to={`/properties/${payment.property_id}/units/${payment.unit_id}`}
                    >
                      {payment.house_number}
                    </Link>
                  </td>
                  <td data-label="Tenant">{payment.tenant_name}</td>
                  <td data-label="Month">{payment.month}</td>
                  <td data-label="Amount">{formatMoney(payment.amount)}</td>
                  <td data-label="Status">
                    <span className={`badge badge--${payment.status}`}>
                      {payment.status}
                    </span>
                    {payment.status === "paid" && payment.method && (
                      <span className="payments-table__method">
                        {" "}
                        {payment.method}
                      </span>
                    )}
                  </td>
                  <td data-label="Paid on">
                    {payment.paid_at ? formatDate(payment.paid_at) : "-"}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </main>
  );
}

export default PaymentsPage;
