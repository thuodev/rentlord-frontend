import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { getUnit, updateUnit } from "../api/units";
import { createTenant, getTenants, moveOutTenant } from "../api/tenants";
import PaymentsSection from "../components/PaymentsSection";

function getErrorMessages(err, fallback) {
  const data = err.response?.data;
  if (Array.isArray(data?.errors)) return data.errors;
  if (data?.error) return [data.error];
  return [fallback];
}

function formatRent(amount) {
  return `KSh ${Number(amount).toLocaleString("en-KE")}`;
}

const emptyForm = { name: "", phone: "", email: "" };

function UnitPage() {
  const { propertyId, unitId } = useParams();

  const [unit, setUnit] = useState(null);
  const [tenant, setTenant] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [saving, setSaving] = useState(false);
  const [errors, setErrors] = useState([]);
  const [editing, setEditing] = useState(false);
  const [editForm, setEditForm] = useState({
    house_number: "",
    rent_amount: "",
  });
  const [editSaving, setEditSaving] = useState(false);
  const [editErrors, setEditErrors] = useState([]);

  useEffect(() => {
    const load = async () => {
      try {
        const [unitData, tenantsData] = await Promise.all([
          getUnit(propertyId, unitId),
          getTenants(propertyId, unitId),
        ]);
        setUnit(unitData);
        setTenant(tenantsData[0] || null);
      } catch (err) {
        if ([403, 404].includes(err.response?.status)) {
          setNotFound(true);
        } else {
          setErrors(getErrorMessages(err, "Could not load this unit."));
        }
      } finally {
        setLoading(false);
      }
    };

    load();
  }, [propertyId, unitId]);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrors([]);
    setSaving(true);

    try {
      const created = await createTenant(propertyId, unitId, {
        name: form.name,
        phone: form.phone,
        email: form.email || null,
      });
      setTenant(created);
      setUnit({ ...unit, tenant_id: created.id });
      setForm(emptyForm);
    } catch (err) {
      setErrors(getErrorMessages(err, "Could not add tenant."));
    } finally {
      setSaving(false);
    }
  };

  const handleMoveOut = async () => {
    const confirmed = window.confirm(
      `Move ${tenant.name} out of this unit? Their payment history is kept.`,
    );
    if (!confirmed) return;

    setErrors([]);
    try {
      await moveOutTenant(propertyId, unitId, tenant.id);
      setTenant(null);
      setUnit({ ...unit, tenant_id: null });
    } catch (err) {
      setErrors(getErrorMessages(err, "Could not move tenant out."));
    }
  };

  const startEdit = () => {
    setEditForm({
      house_number: unit.house_number,
      rent_amount: String(unit.rent_amount),
    });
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
      const updated = await updateUnit(propertyId, unitId, {
        house_number: editForm.house_number,
        rent_amount: Number(editForm.rent_amount),
      });
      setUnit(updated);
      setEditing(false);
    } catch (err) {
      setEditErrors(getErrorMessages(err, "Could not update unit."));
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
        <p>Unit not found.</p>
        <Link to={`/properties/${propertyId}`}>Back to property</Link>
      </main>
    );
  }

  return (
    <main>
      <p>
        <Link to={`/properties/${propertyId}`}>&larr; Back to property</Link>
      </p>

      {unit && !editing && (
        <>
          <h1>Unit {unit.house_number}</h1>
          <p>Rent: {formatRent(unit.rent_amount)} per month</p>
          <button type="button" onClick={startEdit}>
            Edit unit
          </button>
        </>
      )}

      {unit && editing && (
        <form onSubmit={handleEditSubmit}>
          <h2>Edit unit</h2>
          <label htmlFor="edit_house_number">House number</label>
          <input
            id="edit_house_number"
            name="house_number"
            type="text"
            value={editForm.house_number}
            onChange={handleEditChange}
            required
          />
          <label htmlFor="edit_rent_amount">Monthly rent (KSh)</label>
          <input
            id="edit_rent_amount"
            name="rent_amount"
            type="number"
            min="1"
            step="0.01"
            value={editForm.rent_amount}
            onChange={handleEditChange}
            required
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
      {errors.length > 0 && (
        <ul role="alert">
          {errors.map((message) => (
            <li key={message}>{message}</li>
          ))}
        </ul>
      )}

      {tenant ? (
        <section>
          <h2>Tenant</h2>
          <p>
            <strong>{tenant.name}</strong>
          </p>
          <p>Phone: {tenant.phone}</p>
          {tenant.email && <p>Email: {tenant.email}</p>}
          <button type="button" onClick={handleMoveOut}>
            Move out
          </button>
        </section>
      ) : (
        <form onSubmit={handleSubmit}>
          <h2>This unit is vacant. Add a tenant</h2>

          <label htmlFor="name">Full name</label>
          <input
            id="name"
            name="name"
            type="text"
            value={form.name}
            onChange={handleChange}
            required
          />

          <label htmlFor="phone">Phone</label>
          <input
            id="phone"
            name="phone"
            type="tel"
            placeholder="0712345678"
            value={form.phone}
            onChange={handleChange}
            required
          />

          <label htmlFor="email">Email (optional)</label>
          <input
            id="email"
            name="email"
            type="email"
            value={form.email}
            onChange={handleChange}
          />

          <button type="submit" disabled={saving}>
            {saving ? "Adding..." : "Add tenant"}
          </button>
        </form>
      )}

      {tenant && (
        <PaymentsSection
          key={tenant.id}
          propertyId={propertyId}
          unitId={unitId}
          tenantId={tenant.id}
          rentAmount={unit.rent_amount}
        />
      )}
    </main>
  );
}

export default UnitPage;
