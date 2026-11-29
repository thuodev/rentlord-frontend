import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { getProperty, updateProperty } from "../api/properties";
import { createUnit, deleteUnit, getUnits } from "../api/units";

function getErrorMessages(err, fallback) {
  const data = err.response?.data;
  if (Array.isArray(data?.errors)) return data.errors;
  if (data?.error) return [data.error];
  return [fallback];
}

function formatRent(amount) {
  return `KSh ${Number(amount).toLocaleString("en-KE")}`;
}

function PropertyDetailPage() {
  const { propertyId } = useParams();

  const [property, setProperty] = useState(null);
  const [units, setUnits] = useState([]);
  const [form, setForm] = useState({ house_number: "", rent_amount: "" });
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [saving, setSaving] = useState(false);
  const [errors, setErrors] = useState([]);
  const [editing, setEditing] = useState(false);
  const [editForm, setEditForm] = useState({ name: "", address: "" });
  const [editSaving, setEditSaving] = useState(false);
  const [editErrors, setEditErrors] = useState([]);

  useEffect(() => {
    const load = async () => {
      try {
        const [propertyData, unitsData] = await Promise.all([
          getProperty(propertyId),
          getUnits(propertyId),
        ]);
        setProperty(propertyData);
        setUnits(unitsData);
      } catch (err) {
        if ([403, 404].includes(err.response?.status)) {
          setNotFound(true);
        } else {
          setErrors(getErrorMessages(err, "Could not load this property."));
        }
      } finally {
        setLoading(false);
      }
    };

    load();
  }, [propertyId]);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrors([]);
    setSaving(true);

    try {
      const created = await createUnit(propertyId, {
        house_number: form.house_number,
        rent_amount: Number(form.rent_amount),
      });
      setUnits([...units, created]);
      setForm({ house_number: "", rent_amount: "" });
    } catch (err) {
      setErrors(getErrorMessages(err, "Could not add unit."));
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (unit) => {
    const confirmed = window.confirm(
      `Delete unit "${unit.house_number}"? This cannot be undone.`,
    );
    if (!confirmed) return;

    setErrors([]);
    try {
      await deleteUnit(propertyId, unit.id);
      setUnits(units.filter((u) => u.id !== unit.id));
    } catch (err) {
      setErrors(getErrorMessages(err, "Could not delete unit."));
    }
  };

  const startEdit = () => {
    setEditForm({ name: property.name, address: property.address || "" });
    setEditErrors([]);
    setEditing(true);
  };

  const handleEditChange = (e) => {
    setEditForm({ ...editForm, [e.target.name]: e.target.value });
  };

  const handleEditSubmit = async (e) => {
    e.preventDefault();
    setEditErrors([]);
    setEditSaving(true);

    try {
      const updated = await updateProperty(propertyId, editForm);
      setProperty(updated);
      setEditing(false);
    } catch (err) {
      setEditErrors(getErrorMessages(err, "Could not update property."));
    } finally {
      setEditSaving(false);
    }
  };

  if (loading) {
    return (
      <main>
        <p>Loading...</p>
      </main>
    );
  }

  if (notFound) {
    return (
      <main>
        <p>Property not found.</p>
        <Link to="/properties">Back to properties</Link>
      </main>
    );
  }

  return (
    <main>
      <p>
        <Link to="/properties">&larr; All properties</Link>
      </p>

      {property && !editing && (
        <>
          <h1>{property.name}</h1>
          {property.address && <p>{property.address}</p>}
          <button type="button" onClick={startEdit}>
            Edit property
          </button>
        </>
      )}

      {property && editing && (
        <form onSubmit={handleEditSubmit}>
          <h2>Edit property</h2>
          <label htmlFor="edit_name">Name</label>
          <input
            id="edit_name"
            name="name"
            type="text"
            value={editForm.name}
            onChange={handleEditChange}
            required
          />
          <label htmlFor="edit_address">Address</label>
          <input
            id="edit_address"
            name="address"
            type="text"
            value={editForm.address}
            onChange={handleEditChange}
          />
          {editErrors.length > 0 && (
            <ul role="alert">
              {editErrors.map((message) => (
                <li key={message}>{message}</li>
              ))}
            </ul>
          )}
          <button type="submit" disabled={editSaving}>
            {editSaving ? "Saving..." : "Save"}
          </button>{" "}
          <button type="button" onClick={() => setEditing(false)}>
            Cancel
          </button>
        </form>
      )}

      <form onSubmit={handleSubmit}>
        <h2>Add a unit</h2>

        <label htmlFor="house_number">House number</label>
        <input
          id="house_number"
          name="house_number"
          type="text"
          value={form.house_number}
          onChange={handleChange}
          required
        />

        <label htmlFor="rent_amount">Monthly rent (KSh)</label>
        <input
          id="rent_amount"
          name="rent_amount"
          type="number"
          min="1"
          step="0.01"
          value={form.rent_amount}
          onChange={handleChange}
          required
        />

        <button type="submit" disabled={saving}>
          {saving ? "Adding..." : "Add unit"}
        </button>
      </form>

      {errors.length > 0 && (
        <ul role="alert">
          {errors.map((message) => (
            <li key={message}>{message}</li>
          ))}
        </ul>
      )}

      <h2>Units</h2>

      {units.length === 0 && <p>No units yet. Add your first one above.</p>}

      <ul className="card-list">
        {units.map((unit) => (
          <li key={unit.id} className="card-row">
            <div className="card-row__main">
              <Link
                to={`/properties/${propertyId}/units/${unit.id}`}
                className="card-row__title"
              >
                {unit.house_number}
              </Link>
              <p className="card-row__meta">
                {formatRent(unit.rent_amount)} per month{" "}
                <span
                  className={`badge ${
                    unit.tenant_id ? "badge--occupied" : "badge--vacant"
                  }`}
                >
                  {unit.tenant_id ? "Occupied" : "Vacant"}
                </span>
              </p>
            </div>
            <button
              type="button"
              className="btn-danger"
              onClick={() => handleDelete(unit)}
            >
              Delete
            </button>
          </li>
        ))}
      </ul>
    </main>
  );
}

export default PropertyDetailPage;
