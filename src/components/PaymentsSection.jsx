import { useEffect, useState, useCallback } from "react";
import { createPayment, getPayments, markPaid } from "../api/payments";

const MONTHS = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

// The public pay page is served by Express, not by React
const PAY_BASE_URL =
  import.meta.env.VITE_PAY_BASE_URL || "http://localhost:3000";

function getErrorMessages(err, fallback) {
  const data = err.response?.data;
  if (Array.isArray(data?.errors)) return data.errors;
  if (data?.error) return [data.error];
  return [fallback];
}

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

function PaymentsSection({ propertyId, unitId, tenantId, rentAmount }) {
  const [payments, setPayments] = useState([]);
  const [form, setForm] = useState({
    month: MONTHS[new Date().getMonth()],
    due_date: new Date().toISOString().slice(0, 10),
    amount: "",
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [errors, setErrors] = useState([]);
  const [copiedId, setCopiedId] = useState(null);
  const [refreshing, setRefreshing] = useState(false);

  const loadPayments = useCallback(async () => {
    try {
      setPayments(await getPayments(propertyId, unitId, tenantId));
    } catch (err) {
      setErrors(getErrorMessages(err, "Could not load payments."));
    }
  }, [propertyId, unitId, tenantId]);

  useEffect(() => {
    const init = async () => {
      await loadPayments();
      setLoading(false);
    };

    init();
  }, [loadPayments]);

  const handleRefresh = async () => {
    setErrors([]);
    setRefreshing(true);
    await loadPayments();
    setRefreshing(false);
  };

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrors([]);

    // The dashboard matches payments by month name, so two payments for the
    // same month would show up twice there
    if (payments.some((p) => p.month === form.month)) {
      setErrors([`A payment for ${form.month} already exists.`]);
      return;
    }

    setSaving(true);
    try {
      const body = { month: form.month, due_date: form.due_date };
      if (form.amount) body.amount = Number(form.amount);

      const created = await createPayment(propertyId, unitId, tenantId, body);
      setPayments([created, ...payments]);
      setForm({ ...form, amount: "" });
    } catch (err) {
      setErrors(getErrorMessages(err, "Could not create payment."));
    } finally {
      setSaving(false);
    }
  };

  const handleMarkPaid = async (payment) => {
    const confirmed = window.confirm(
      `Mark ${payment.month} as paid manually (cash or bank)?`,
    );
    if (!confirmed) return;

    setErrors([]);
    try {
      const updated = await markPaid(propertyId, unitId, tenantId, payment.id);
      setPayments(payments.map((p) => (p.id === updated.id ? updated : p)));
    } catch (err) {
      setErrors(getErrorMessages(err, "Could not mark payment as paid."));
    }
  };

  const handleCopy = async (payment) => {
    const link = `${PAY_BASE_URL}/pay/${payment.pay_token}`;
    try {
      await navigator.clipboard.writeText(link);
      setCopiedId(payment.id);
      setTimeout(() => setCopiedId(null), 2000);
    } catch {
      setErrors([
        "Could not copy the link. Copy it from the address bar instead.",
      ]);
    }
  };

  return (
    <section>
      <div className="section-head">
        <h2>Payments</h2>
        <button type="button" onClick={handleRefresh} disabled={refreshing}>
          {refreshing ? "Refreshing..." : "Refresh"}
        </button>
      </div>

      <form onSubmit={handleSubmit}>
        <h3>Request a payment</h3>

        <label htmlFor="month">Month</label>
        <select
          id="month"
          name="month"
          value={form.month}
          onChange={handleChange}
        >
          {MONTHS.map((month) => (
            <option key={month} value={month}>
              {month}
            </option>
          ))}
        </select>

        <label htmlFor="due_date">Due date</label>
        <input
          id="due_date"
          name="due_date"
          type="date"
          value={form.due_date}
          onChange={handleChange}
          required
        />

        <label htmlFor="amount">
          Amount (leave blank to use the rent, {formatMoney(rentAmount)})
        </label>
        <input
          id="amount"
          name="amount"
          type="number"
          min="1"
          step="0.01"
          value={form.amount}
          onChange={handleChange}
        />

        <button type="submit" disabled={saving}>
          {saving ? "Creating..." : "Create payment"}
        </button>
      </form>

      {errors.length > 0 && (
        <ul role="alert">
          {errors.map((message) => (
            <li key={message}>{message}</li>
          ))}
        </ul>
      )}

      {loading && <p>Loading payments...</p>}

      {!loading && payments.length === 0 && <p>No payments yet.</p>}
      <ul className="card-list">
        {payments.map((payment) => (
          <li key={payment.id} className="card-row card-row--wrap">
            <div className="card-row__main">
              <p className="card-row__title">
                {payment.month}{" "}
                <span className={`badge badge--${payment.status}`}>
                  {payment.status}
                </span>
              </p>

              <p className="card-row__meta">
                {formatMoney(payment.amount)} - due{" "}
                {formatDate(payment.due_date)}
                {payment.status === "paid" && payment.paid_at && (
                  <>
                    {" "}
                    - paid {formatDate(payment.paid_at)}
                    {payment.method ? ` via ${payment.method}` : ""}
                  </>
                )}
              </p>

              {payment.status === "processing" && (
                <p className="card-row__meta">
                  Payment in progress. Tap Refresh to see the result.
                </p>
              )}
            </div>

            {payment.status === "pending" && (
              <div className="card-row__actions">
                <button type="button" onClick={() => handleCopy(payment)}>
                  {copiedId === payment.id ? "Copied!" : "Copy pay link"}
                </button>
                <button type="button" onClick={() => handleMarkPaid(payment)}>
                  Mark paid
                </button>
              </div>
            )}
          </li>
        ))}
      </ul>
    </section>
  );
}

export default PaymentsSection;
