import client from "./client";

const base = (propertyId, unitId) =>
  `/properties/${propertyId}/units/${unitId}/tenants`;

export async function getTenants(propertyId, unitId) {
  const res = await client.get(base(propertyId, unitId));
  return res.data;
}

export async function createTenant(propertyId, unitId, data) {
  const res = await client.post(base(propertyId, unitId), data);
  return res.data;
}

export async function deleteTenant(propertyId, unitId, tenantId) {
  await client.delete(`${base(propertyId, unitId)}/${tenantId}`);
}

export async function moveOutTenant(propertyId, unitId, tenantId) {
  const res = await client.patch(
    `${base(propertyId, unitId)}/${tenantId}/move-out`,
  );
  return res.data;
}
