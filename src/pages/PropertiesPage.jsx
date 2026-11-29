import { useEffect, useState } from "react";
import {
  createProperty,
  deleteProperty,
  getProperties,
} from "../api/properties";

import { Link } from "react-router-dom";

function getErrorMessages(err, fallback) {
  const data = err.response?.data;
  if (Array.isArray(data?.errors)) return data.errors;
  if (data?.error) return [data.error];
  return [fallback];
}

function PropertiesPage() {
  const [properties, setProperties] = useState([]);
  const [form, setForm] = useState({ name: "", address: "" });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [errors, setErrors] = useState([]);

  useEffect(() => {
    const load = async () => {
      try {
        setProperties(await getProperties());
      } catch (err) {
        setErrors(getErrorMessages(err, "Could not load properties."));
      } finally {
        setLoading(false);
      }
    };

    load();
  }, []);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrors([]);
    setSaving(true);

    try {
      const created = await createProperty(form);
      setProperties([...properties, created]);
      setForm({ name: "", address: "" });
    } catch (err) {
      setErrors(getErrorMessages(err, "Could not add property."));
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (property) => {
    const confirmed = window.confirm(
      `Delete "${property.name}"? This cannot be undone.`,
    );
    if (!confirmed) return;

    setErrors([]);
    try {
      await deleteProperty(property.id);
      setProperties(properties.filter((p) => p.id !== property.id));
    } catch (err) {
      setErrors(getErrorMessages(err, "Could not delete property."));
    }
  };

  return (
    <main>
      <h1>Properties</h1>

      <form onSubmit={handleSubmit}>
        <h2>Add a property</h2>

        <label htmlFor="name">Name</label>
        <input
          id="name"
          name="name"
          type="text"
          value={form.name}
          onChange={handleChange}
          required
        />

        <label htmlFor="address">Address</label>
        <input
          id="address"
          name="address"
          type="text"
          value={form.address}
          onChange={handleChange}
        />

        <button type="submit" disabled={saving}>
          {saving ? "Adding..." : "Add property"}
        </button>
      </form>

      {errors.length > 0 && (
        <ul role="alert">
          {errors.map((message) => (
            <li key={message}>{message}</li>
          ))}
        </ul>
      )}

      {loading && <p>Loading...</p>}

      {!loading && properties.length === 0 && (
        <p>No properties yet. Add your first one above.</p>
      )}

      <ul className="card-list">
        {properties.map((property) => (
          <li key={property.id} className="card-row">
            <div className="card-row__main">
              <Link
                to={`/properties/${property.id}`}
                className="card-row__title"
              >
                {property.name}
              </Link>
              {property.address && (
                <p className="card-row__meta">{property.address}</p>
              )}
            </div>
            <button
              type="button"
              className="btn-danger"
              onClick={() => handleDelete(property)}
            >
              Delete
            </button>
          </li>
        ))}
      </ul>
    </main>
  );
}

export default PropertiesPage;
