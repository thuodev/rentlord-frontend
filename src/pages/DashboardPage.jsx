import { useEffect, useState } from "react";

import client from "../api/client";

import StatCard from "../components/StatCard";

function DashboardPage() {
  const [summary, setSummary] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadSummary = async () => {
      try {
        const res = await client.get("/dashboard/summary");
        setSummary(res.data);
      } catch (err) {
        setError(err.response?.data?.error || "Could not load dashboard.");
      } finally {
        setLoading(false);
      }
    };

    loadSummary();
  }, []);

  return (
    <main>
      <header>
        <h1>Dashboard</h1>
      </header>

      {loading && <p>Loading...</p>}
      {error && <p role="alert">{error}</p>}

      {summary && (
        <>
          <section className="stats">
            <StatCard label="Total units" value={summary.totalUnits} />
            <StatCard label="Occupied" value={summary.occupied} />
            <StatCard label="Vacant" value={summary.vacant} />
            <StatCard label="Paid this month" value={summary.paid} />
            <StatCard label="Unpaid this month" value={summary.unpaid} />
          </section>

          {summary.units.length === 0 && (
            <p>No units yet. Add a property to get started.</p>
          )}
        </>
      )}
    </main>
  );
}

export default DashboardPage;
