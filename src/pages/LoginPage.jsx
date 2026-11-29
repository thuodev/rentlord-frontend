import { useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { loginLandlord } from "../api/auth";
import { useAuth } from "../context/AuthContext";
import PasswordField from "../components/PasswordField";

function LoginPage() {
  const { isAuthenticated, saveToken } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({ email: "", password: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  if (isAuthenticated) {
    return <Navigate to="/dashboard" replace />;
  }

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const data = await loginLandlord(form);
      saveToken(data.token);
      navigate("/dashboard", { replace: true });
    } catch (err) {
      const data = err.response?.data;
      setError(
        data?.error || data?.errors?.[0] || "Could not log in. Try again.",
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="auth">
      <h1>Rentlord</h1>
      <p>Log in to manage your properties and tenants</p>

      <form onSubmit={handleSubmit}>
        <label htmlFor="email">Email</label>
        <input
          id="email"
          name="email"
          type="email"
          value={form.email}
          onChange={handleChange}
          required
        />

        <label htmlFor="password">Password</label>
        <PasswordField
          id="password"
          name="password"
          value={form.password}
          onChange={handleChange}
          autoComplete="current-password"
          required
        />

        {error && <p role="alert">{error}</p>}

        <button type="submit" disabled={loading}>
          {loading ? "Logging in..." : "Log in"}
        </button>
      </form>

      <p>
        No account yet? <Link to="/register">Register</Link>
      </p>
    </main>
  );
}

export default LoginPage;
