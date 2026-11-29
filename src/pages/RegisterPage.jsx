import { useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { registerLandlord } from "../api/auth";
import { useAuth } from "../context/AuthContext";
import PasswordField from "../components/PasswordField";

function RegisterPage() {
  const { isAuthenticated, saveToken } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    password: "",
  });
  const [errors, setErrors] = useState([]);
  const [loading, setLoading] = useState(false);

  if (isAuthenticated) {
    return <Navigate to="/dashboard" replace />;
  }

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrors([]);
    setLoading(true);

    try {
      const data = await registerLandlord(form);
      saveToken(data.token);
      navigate("/dashboard", { replace: true });
    } catch (err) {
      const data = err.response?.data;
      if (Array.isArray(data?.errors)) {
        setErrors(
          data.errors.map((item) =>
            typeof item === "string" ? item : item.message,
          ),
        );
      } else if (data?.error) {
        setErrors([data.error]);
      } else {
        setErrors(["Could not register. Try again."]);
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="auth">
      <h1>Create your Rentlord account</h1>

      <form onSubmit={handleSubmit}>
        <label htmlFor="name">Full name</label>
        <input
          id="name"
          name="name"
          type="text"
          value={form.name}
          onChange={handleChange}
          required
        />

        <label htmlFor="email">Email</label>
        <input
          id="email"
          name="email"
          type="email"
          value={form.email}
          onChange={handleChange}
          required
        />

        <label htmlFor="phone">Phone</label>
        <input
          id="phone"
          name="phone"
          type="tel"
          value={form.phone}
          onChange={handleChange}
          required
        />

        <label htmlFor="password">Password</label>
        <PasswordField
          id="password"
          name="password"
          value={form.password}
          onChange={handleChange}
          autoComplete="new-password"
          required
        />

        {errors.length > 0 && (
          <ul role="alert">
            {errors.map((message) => (
              <li key={message}>{message}</li>
            ))}
          </ul>
        )}

        <button type="submit" disabled={loading}>
          {loading ? "Creating account..." : "Register"}
        </button>
      </form>

      <p>
        Already have an account? <Link to="/login">Log in</Link>
      </p>
    </main>
  );
}

export default RegisterPage;
