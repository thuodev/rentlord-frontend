import client from "./client";

const base = (propertyId, unitId, tenantId) =>
  `/properties/${propertyId}/units/${unitId}/tenants/${tenantId}/payments`;

export async function getPayments(propertyId, unitId, tenantId) {
  const res = await client.get(base(propertyId, unitId, tenantId));
  return res.data;
}

export async function createPayment(propertyId, unitId, tenantId, data) {
  const res = await client.post(base(propertyId, unitId, tenantId), data);
  return res.data;
}

export async function markPaid(propertyId, unitId, tenantId, paymentId) {
  const res = await client.patch(
    `${base(propertyId, unitId, tenantId)}/${paymentId}/mark-paid`,
  );
  return res.data;
}
